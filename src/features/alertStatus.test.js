import { describe, expect, it } from 'vitest';
import {
  countAlertsByStatus,
  filterAlertsByStatus,
  getAlertStatus,
  getAlertStatusLabel,
} from './alertStatus';

// Shaped like the demo account's alerts: AAPL still waiting, MSFT already fired.
const alerts = [
  { _id: '1', symbol: 'AAPL', status: 'active', triggered: false },
  { _id: '2', symbol: 'MSFT', status: 'triggered', triggered: true, triggeredPrice: 384.2 },
];

describe('alert status', () => {
  it('does not count a triggered alert as active', () => {
    expect(countAlertsByStatus(alerts)).toEqual({ total: 2, active: 1, triggered: 1, disabled: 0 });
  });

  it('treats a legacy record with only triggered: true as triggered', () => {
    expect(getAlertStatus({ symbol: 'TSLA', triggered: true })).toBe('triggered');
    expect(countAlertsByStatus([{ symbol: 'TSLA', triggered: true }]).active).toBe(0);
  });

  it('filters by status', () => {
    expect(filterAlertsByStatus(alerts, 'active').map((a) => a.symbol)).toEqual(['AAPL']);
    expect(filterAlertsByStatus(alerts, 'triggered').map((a) => a.symbol)).toEqual(['MSFT']);
    expect(filterAlertsByStatus(alerts, 'all')).toHaveLength(2);
  });

  it('labels statuses in sentence case', () => {
    expect(getAlertStatusLabel('active')).toBe('Active');
    expect(getAlertStatusLabel('triggered')).toBe('Triggered');
  });
});
