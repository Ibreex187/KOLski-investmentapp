import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import NewUserView from './NewUserView';
import {
  CASH_COLOUR,
  defaultRange,
  rangeAvailability,
  allocationRows,
  chartRows,
  dashboardView,
  onboardingSteps,
  signedCurrency,
  signedPercent,
} from './dashboardState';

const states = (input) => Object.fromEntries(onboardingSteps(input).map((step) => [step.key, step.state]));
const renderNewUser = (props) => renderToStaticMarkup(
  <MemoryRouter><NewUserView {...props} /></MemoryRouter>,
);

describe('dashboardView', () => {
  it('shows the new-user state when there are no holdings', () => {
    expect(dashboardView({ dashboard: { holdings: [], summary: { cash_balance: 0 } } })).toBe('new-user');
    expect(dashboardView({ dashboard: { summary: { cash_balance: 500 } } })).toBe('new-user');
  });

  it('shows the populated dashboard once there is a holding', () => {
    expect(dashboardView({ dashboard: { holdings: [{ symbol: 'AAPL' }] } })).toBe('populated');
  });

  it('waits for the first payload, and reports an error only when nothing is cached', () => {
    expect(dashboardView({ dashboard: null, loading: true })).toBe('loading');
    expect(dashboardView({ dashboard: null, error: 'Down' })).toBe('error');
    expect(dashboardView({ dashboard: { holdings: [{ symbol: 'AAPL' }] }, error: 'Down' })).toBe('populated');
  });
});

describe('onboardingSteps', () => {
  it('starts with email verification for an unverified user', () => {
    expect(states({ user: { isVerified: false } })).toEqual({ verify: 'active', funding: 'upcoming', trade: 'upcoming' });
    const html = renderNewUser({ user: { isVerified: false } });
    expect(html).toContain('href="/verify-email"');
    expect(html).not.toContain('href="/deposits"');
  });

  it('asks a verified user for virtual cash', () => {
    expect(states({ user: { isVerified: true } })).toEqual({ verify: 'done', funding: 'active', trade: 'upcoming' });
    const html = renderNewUser({ user: { isVerified: true } });
    expect(html).toContain('href="/deposits"');
    expect(html).not.toContain('href="/verify-email"');
  });

  it('shows a pending deposit as pending approval, with no button', () => {
    expect(states({ user: { isVerified: true }, pendingDeposits: 1 })).toEqual({ verify: 'done', funding: 'pending', trade: 'upcoming' });
    const html = renderNewUser({ user: { isVerified: true }, pendingDeposits: 1 });
    expect(html).toContain('Pending approval');
    expect(html).not.toContain('href="/deposits"');
    expect(html).not.toContain('href="/trade"');
  });

  it('makes trading the active step once cash has arrived, with cash shown above the steps', () => {
    expect(states({ user: { isVerified: true }, cash: 5000 })).toEqual({ verify: 'done', funding: 'done', trade: 'active' });
    const html = renderNewUser({ user: { isVerified: true }, cash: 5000 });
    expect(html).toContain('href="/trade"');
    expect(html).toContain('$5,000.00');
    expect(html.indexOf('$5,000.00')).toBeLessThan(html.indexOf('Welcome to KOLski'));
  });

  it('shows no cash card and no zero figures before cash arrives', () => {
    const html = renderNewUser({ user: { isVerified: true } });
    expect(html).not.toContain('$0.00');
    expect(html).not.toContain('aria-label="Cash"');
  });
});

describe('figures', () => {
  it('rebases the portfolio and the benchmark to 0% at the range start', () => {
    const performance = {
      ranges: { '1W': { from: '2026-12-02', benchmark_from: '2026-12-02' } },
      series: [{ date: '2026-12-01', index: 1 }, { date: '2026-12-02', index: 1.1 }, { date: '2026-12-09', index: 1.21 }],
      benchmark: { series: [{ date: '2026-12-02', close: 500 }, { date: '2026-12-09', close: 510 }] },
    };
    const rows = chartRows(performance, '1W');
    expect(rows.map((row) => row.date)).toEqual(['2026-12-02', '2026-12-09']);
    expect(rows[0].portfolio).toBeCloseTo(0);
    expect(rows[1].portfolio).toBeCloseTo(10);
    expect(rows[1].benchmark).toBeCloseTo(2);
  });

  it('lists cash first in the allocation', () => {
    const rows = allocationRows({
      cash: 600,
      totalValue: 1000,
      holdings: [{ symbol: 'A', market_value: 100 }, { symbol: 'B', market_value: 300 }],
    });
    expect(rows.map((row) => row.label)).toEqual(['Cash', 'B', 'A']);
    expect(rows[0].colour).toBe(CASH_COLOUR);
    expect(rows[0].percent).toBe(60);
    expect(new Set(rows.map((row) => row.colour)).size).toBe(rows.length);
  });

  it('signs figures with a true minus', () => {
    expect(signedCurrency(-64.36)).toBe('−$64.36');
    expect(signedCurrency(48.2)).toBe('+$48.20');
    expect(signedPercent(-7.2, 1)).toBe('−7.2%');
  });
});

describe('rangeAvailability', () => {
  const series = (days) => Array.from({ length: days + 1 }, (_, i) => ({ date: new Date(Date.UTC(2026, 9, 25) + i * 86400000).toISOString(), index: 1 }));

  it('disables ranges longer than the history and keeps All', () => {
    const available = rangeAvailability({ series: series(45) });
    expect(available).toEqual({ ALL: true, '1W': true, '1M': true, '3M': false, '1Y': false });
    expect(defaultRange(available)).toBe('ALL');
  });

  it('enables 3M once there are three months of history', () => {
    const available = rangeAvailability({ series: series(120) });
    expect(available['3M']).toBe(true);
    expect(available['1Y']).toBe(false);
    expect(defaultRange(available)).toBe('3M');
  });

  it('disables 1Y when it would start on the same day as 3M and All', () => {
    const from = '2025-12-01T00:00:00.000Z';
    const available = rangeAvailability({
      series: series(400),
      ranges: { '3M': { from }, '1Y': { from }, ALL: { from } },
    });
    expect(available['1Y']).toBe(false);
    expect(available.ALL).toBe(true);
  });

  it('leaves only All with no history', () => {
    expect(rangeAvailability({ series: [] })).toEqual({ ALL: true, '1W': false, '1M': false, '3M': false, '1Y': false });
  });
});
