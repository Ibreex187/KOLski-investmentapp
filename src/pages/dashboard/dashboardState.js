// Which Dashboard to show, and the new-user steps. Pure, so they are unit-tested.

// 'loading' until the first payload arrives, 'error' when it failed and nothing is cached,
// 'new-user' when there are no holdings, else 'populated'.
export function dashboardView({ dashboard, loading = false, error = null } = {}) {
  if (!dashboard) return loading || !error ? 'loading' : 'error';
  const holdings = Array.isArray(dashboard.holdings) ? dashboard.holdings : [];
  return holdings.length ? 'populated' : 'new-user';
}

// Step states: 'done', 'active' (the one to do now), 'pending' (waiting on someone else)
// or 'upcoming' (not possible yet).
export function onboardingSteps({ user, cash = 0, pendingDeposits = 0 } = {}) {
  const verified = Boolean(user?.isVerified);
  const hasCash = Number(cash) > 0;

  const verify = verified ? 'done' : 'active';
  let funding;
  if (hasCash) funding = 'done';
  else if (pendingDeposits > 0) funding = 'pending';
  else funding = verified ? 'active' : 'upcoming';
  const trade = hasCash ? 'active' : 'upcoming';

  return [
    { key: 'verify', state: verify },
    { key: 'funding', state: funding },
    { key: 'trade', state: trade },
  ];
}

export const RANGE_KEYS = ['1W', '1M', '3M', '1Y', 'ALL'];
export const RANGE_LABELS = { '1W': '1W', '1M': '1M', '3M': '3M', '1Y': '1Y', ALL: 'All' };

const dayKey = (value) => String(value).slice(0, 10);

// Chart rows for one range: the portfolio's time-weighted index and the benchmark's closes,
// both rebased to 0% at the range's start, merged by day.
export function chartRows(performance, range) {
  const figures = performance?.ranges?.[range];
  if (!figures) return [];
  const rows = new Map();
  const row = (key) => {
    if (!rows.has(key)) rows.set(key, { date: key, portfolio: null, benchmark: null });
    return rows.get(key);
  };

  const from = new Date(figures.from).getTime();
  const portfolio = (performance.series || []).filter((point) => new Date(point.date).getTime() >= from);
  const base = portfolio[0]?.index;
  if (base) {
    for (const point of portfolio) row(dayKey(point.date)).portfolio = (point.index / base - 1) * 100;
  }

  if (figures.benchmark_from) {
    const closes = (performance.benchmark?.series || []).filter((point) => point.date >= figures.benchmark_from);
    const first = closes[0]?.close;
    if (first) {
      for (const point of closes) row(dayKey(point.date)).benchmark = (point.close / first - 1) * 100;
    }
  }

  return [...rows.values()].sort((a, b) => a.date.localeCompare(b.date));
}

// Allocation: cash first, then holdings by weight. Colours differ in hue and lightness.
export const ALLOCATION_COLOURS = ['#60a5fa', '#2dd4bf', '#f59e0b', '#c084fc', '#f472b6', '#a3e635', '#fb923c', '#e2e8f0'];
export const CASH_COLOUR = '#64748b';
const OTHER_LIMIT = ALLOCATION_COLOURS.length;

export function allocationRows({ cash = 0, totalValue = 0, holdings = [] }) {
  const share = (value) => (totalValue > 0 ? (value / totalValue) * 100 : 0);
  const sorted = [...holdings].sort((a, b) => b.market_value - a.market_value);
  const shown = sorted.length > OTHER_LIMIT ? sorted.slice(0, OTHER_LIMIT - 1) : sorted;
  const rest = sorted.slice(shown.length);

  const rows = [{ key: 'cash', label: 'Cash', value: cash, percent: share(cash), colour: CASH_COLOUR }];
  shown.forEach((holding, index) => rows.push({
    key: holding.symbol,
    label: holding.symbol,
    value: holding.market_value,
    percent: share(holding.market_value),
    colour: ALLOCATION_COLOURS[index],
  }));
  if (rest.length) {
    const value = rest.reduce((sum, holding) => sum + holding.market_value, 0);
    rows.push({ key: 'other', label: `${rest.length} others`, value, percent: share(value), colour: ALLOCATION_COLOURS[OTHER_LIMIT - 1] });
  }
  return rows;
}

// "Bought 2 TSLA", "Deposit approved", ... with the sign of the cash movement.
export function activityLine(tx) {
  const shares = Number(tx.shares || 0);
  const pending = tx.status === 'pending';
  const failed = tx.status === 'failed';
  switch (tx.type) {
    case 'buy':
      return { text: `Bought ${shares} ${tx.symbol}`, amount: tx.total, sign: 0 };
    case 'sell':
      return { text: `Sold ${shares} ${tx.symbol}`, amount: tx.total, sign: 0 };
    case 'deposit':
      return { text: pending ? 'Deposit pending' : failed ? 'Deposit rejected' : 'Deposit approved', amount: tx.total, sign: pending || failed ? 0 : 1 };
    case 'withdrawal':
      return { text: pending ? 'Withdrawal pending' : failed ? 'Withdrawal rejected' : 'Withdrawal approved', amount: tx.total, sign: pending || failed ? 0 : -1 };
    default:
      return { text: tx.type, amount: tx.total, sign: 0 };
  }
}

// Signed figures use a true minus sign, and 'gain' / 'loss' / 'flat' picks the colour.
const MINUS = '−';
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function toneOf(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount === 0) return 'flat';
  return amount > 0 ? 'gain' : 'loss';
}

export function signedCurrency(value) {
  const amount = Number(value) || 0;
  return `${amount < 0 ? MINUS : '+'}${usd.format(Math.abs(amount))}`;
}

export function signedPercent(value, digits = 2) {
  const amount = Number(value) || 0;
  return `${amount < 0 ? MINUS : '+'}${Math.abs(amount).toFixed(digits)}%`;
}

// Which range buttons can be used. A range is unavailable when it reaches back before the
// first day of history (one day of slack for snapshot times). 1Y is also unavailable when
// it would start on the same day as both 3M and All. All is always available.
export const RANGE_DAYS = { '1W': 7, '1M': 30, '3M': 91, '1Y': 365 };
const DAY_MS = 24 * 60 * 60 * 1000;

export function rangeAvailability(performance) {
  const series = performance?.series || [];
  const available = { ALL: true };
  const first = series.length ? new Date(series[0].date).getTime() : NaN;
  const last = series.length ? new Date(series[series.length - 1].date).getTime() : NaN;
  for (const [key, days] of Object.entries(RANGE_DAYS)) {
    available[key] = series.length > 1 && last - days * DAY_MS >= first - DAY_MS;
  }
  const from = (key) => performance?.ranges?.[key]?.from;
  if (from('3M') && from('1Y') === from('3M') && from('ALL') === from('3M')) available['1Y'] = false;
  return available;
}

// 3M when there is enough history for it, otherwise everything there is.
export const defaultRange = (availability) => (availability['3M'] ? '3M' : 'ALL');
