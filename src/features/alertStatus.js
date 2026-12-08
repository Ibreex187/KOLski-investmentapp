// One place that decides an alert's status and the counts shown for it.
//
// Alerts are one-shot: the server creates them "active", and the scheduled check flips an
// alert to "triggered" (with triggeredAt / triggeredPrice) the first time the price crosses
// the target. A triggered alert never re-arms. "disabled" exists in the model but nothing in
// the app sets it today.

export const ALERT_STATUSES = ['active', 'triggered', 'disabled'];

const STATUS_LABELS = {
  active: 'Active',
  triggered: 'Triggered',
  disabled: 'Disabled',
};

// Older records may only carry the boolean "triggered" flag.
export function getAlertStatus(alert) {
  if (!alert) return 'active';
  if (ALERT_STATUSES.includes(alert.status)) return alert.status;
  return alert.triggered ? 'triggered' : 'active';
}

export function getAlertStatusLabel(status) {
  return STATUS_LABELS[status] || 'Unknown';
}

export function countAlertsByStatus(alerts = []) {
  const counts = { total: 0, active: 0, triggered: 0, disabled: 0 };
  for (const alert of alerts) {
    counts.total += 1;
    counts[getAlertStatus(alert)] += 1;
  }
  return counts;
}

export function filterAlertsByStatus(alerts = [], filter = 'all') {
  if (filter === 'all') return alerts;
  return alerts.filter((alert) => getAlertStatus(alert) === filter);
}
