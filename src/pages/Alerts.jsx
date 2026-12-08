import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import ErrorState from '../components/common/ErrorState';
import PageSkeleton from '../components/common/PageSkeleton';
import FilterPillGroup from '../components/dashboard/FilterPillGroup';
import PageHero from '../components/dashboard/PageHero';
import PremiumPage from '../components/layout/PremiumPage';
import { ALERT_SCHEDULE_TEXT } from '../content/alertSchedule';
import {
  countAlertsByStatus,
  filterAlertsByStatus,
  getAlertStatus,
  getAlertStatusLabel,
} from '../features/alertStatus';
import {
  clearAlertAction,
  clearPortfolioError,
  createPriceAlert,
  deletePriceAlert,
  fetchPortfolioOverview,
  fetchPriceAlerts,
} from '../features/portfolioSlice';
import { formatCurrency, formatDate } from '../services/formatters';

const initialForm = {
  symbol: '',
  targetPrice: '',
  direction: 'above',
};

const FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'triggered', label: 'Triggered' },
];

const EMPTY_TEXT = {
  all: 'No alerts yet. Create one above.',
  active: 'No active alerts.',
  triggered: 'No triggered alerts yet.',
};

function summaryText(counts) {
  if (!counts.total) return 'No alerts yet';
  const parts = [`${counts.active} active`, `${counts.triggered} triggered`];
  if (counts.disabled) parts.push(`${counts.disabled} disabled`);
  return parts.join(' · ');
}

// One alert. On desktop its cells sit in the same grid as the header row; on small screens
// the row becomes a card and each cell shows its own label. The labels are always in the
// markup, so screen readers hear "Symbol AAPL" rather than a bare value.
function AlertRow({ alert, busy, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const confirmRef = useRef(null);
  const deleteRef = useRef(null);
  const wasConfirming = useRef(false);
  const status = getAlertStatus(alert);
  const hasTriggerDetail = status === 'triggered' && (alert.triggeredAt || alert.triggeredPrice != null);

  // Move focus into the inline confirm when it opens, and back to the delete button when it closes.
  useEffect(() => {
    if (confirming) confirmRef.current?.focus();
    else if (wasConfirming.current) deleteRef.current?.focus();
    wasConfirming.current = confirming;
  }, [confirming]);

  return (
    <li className="alert-list__row">
      <span className="alert-list__cell alert-list__symbol">
        <span className="alert-list__label">Symbol </span>
        {alert.symbol}
      </span>
      <span className="alert-list__cell">
        <span className="alert-list__label">Direction </span>
        {alert.direction === 'below' ? 'Below' : 'Above'}
      </span>
      <span className="alert-list__cell alert-list__number">
        <span className="alert-list__label">Target </span>
        {formatCurrency(alert.target_price)}
      </span>
      <span className="alert-list__cell alert-list__status">
        <span className="alert-list__label">Status </span>
        <span className={`alert-status alert-status--${status}`}>{getAlertStatusLabel(status)}</span>
        {hasTriggerDetail ? (
          <small className="alert-list__detail">
            {alert.triggeredAt ? formatDate(alert.triggeredAt) : null}
            {alert.triggeredAt && alert.triggeredPrice != null ? ' at ' : null}
            {alert.triggeredPrice != null ? (
              <span className="alert-list__number">{formatCurrency(alert.triggeredPrice)}</span>
            ) : null}
          </small>
        ) : null}
      </span>
      <span className="alert-list__cell">
        <span className="alert-list__label">Created </span>
        {formatDate(alert.createdAt)}
      </span>
      <span className="alert-list__cell alert-list__actions">
        {confirming ? (
          <span
            className="alert-confirm"
            role="group"
            aria-label={`Confirm deleting the ${alert.symbol} alert`}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setConfirming(false);
            }}
          >
            <span className="alert-confirm__text">Delete?</span>
            <button
              ref={confirmRef}
              type="button"
              className="mini-action-btn mini-action-btn--danger alert-confirm__btn"
              onClick={() => onDelete(alert._id)}
              disabled={busy}
            >
              Delete
            </button>
            <button
              type="button"
              className="mini-action-btn panel-button--secondary alert-confirm__btn"
              onClick={() => setConfirming(false)}
            >
              Cancel
            </button>
          </span>
        ) : (
          <button
            ref={deleteRef}
            type="button"
            className="alert-icon-btn"
            aria-label={`Delete ${alert.symbol} alert`}
            title="Delete alert"
            onClick={() => setConfirming(true)}
            disabled={busy}
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        )}
      </span>
    </li>
  );
}

export default function Alerts({ isLoading = false }) {
  const dispatch = useDispatch();
  const {
    alerts,
    alertsLoading,
    alertActionLoading,
    lastAlertAction,
    overview,
    overviewLoading,
    error,
  } = useSelector((state) => state.portfolio);
  const [form, setForm] = useState(initialForm);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    dispatch(fetchPriceAlerts());

    if (!overview && !overviewLoading) {
      dispatch(fetchPortfolioOverview());
    }
  }, [dispatch, overview, overviewLoading]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  useEffect(() => {
    if (!lastAlertAction) return;

    toast.success(lastAlertAction.type === 'created' ? 'Price alert created.' : 'Price alert deleted.');
    dispatch(clearAlertAction());
  }, [lastAlertAction, dispatch]);

  const holdings = Array.isArray(overview?.holdings) ? overview.holdings : [];
  const holdingSymbols = [...new Set(holdings.map((item) => item.symbol).filter(Boolean))].slice(0, 8);

  const counts = useMemo(() => countAlertsByStatus(alerts), [alerts]);
  const visibleAlerts = useMemo(() => filterAlertsByStatus(alerts, filter), [alerts, filter]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const targetPrice = Number(form.targetPrice);
    if (!form.symbol.trim() || !(targetPrice > 0)) {
      toast.error('Enter a symbol and a target price above 0.');
      return;
    }

    try {
      await dispatch(
        createPriceAlert({
          symbol: form.symbol,
          targetPrice,
          direction: form.direction,
        })
      ).unwrap();

      setForm(initialForm);
    } catch {
      // handled via shared error state
    }
  };

  const handleDelete = async (id) => {
    if (!id) return;

    try {
      await dispatch(deletePriceAlert(id)).unwrap();
    } catch {
      // handled via shared error state
    }
  };

  const handleRetry = () => {
    dispatch(clearPortfolioError());
    dispatch(fetchPriceAlerts());
    dispatch(fetchPortfolioOverview());
  };

  if (isLoading || (alertsLoading && !alerts.length && overviewLoading && !overview)) {
    return <PageSkeleton variant="table" />;
  }

  if (error && !alertsLoading && !overviewLoading && !alerts.length && !overview) {
    return (
      <ErrorState
        title="Alerts unavailable"
        message={error}
        actionLabel="Reload alerts"
        onRetry={handleRetry}
      />
    );
  }

  return (
    <PremiumPage>
      <PageHero
        title="Price alerts"
        description={`Get an email when a stock crosses your target price. ${ALERT_SCHEDULE_TEXT}`}
        compact
      />

      <p className="alert-summary" aria-live="polite">{summaryText(counts)}</p>

      <section className="premium-card-block alert-card" aria-labelledby="new-alert-title">
        <h2 id="new-alert-title" className="alert-card__title">New alert</h2>

        <form className="alert-form" onSubmit={handleSubmit} noValidate>
          <div className="alert-form__field">
            <label htmlFor="alert-symbol">Symbol</label>
            <input
              id="alert-symbol"
              className="form-control"
              value={form.symbol}
              onChange={(event) =>
                setForm((current) => ({ ...current, symbol: event.target.value.toUpperCase() }))
              }
              placeholder="e.g. AAPL"
              autoComplete="off"
              spellCheck={false}
            />
            {holdingSymbols.length ? (
              <div className="alert-form__chips">
                <span id="alert-holdings-label">From your holdings:</span>
                <div role="group" aria-labelledby="alert-holdings-label" className="alert-form__chip-list">
                  {holdingSymbols.map((symbol) => (
                    <button
                      key={symbol}
                      type="button"
                      className="alert-chip"
                      aria-pressed={form.symbol === symbol}
                      onClick={() => setForm((current) => ({ ...current, symbol }))}
                    >
                      {symbol}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="alert-form__field">
            <label htmlFor="alert-target">Target price (USD)</label>
            <input
              id="alert-target"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              className="form-control alert-list__number"
              value={form.targetPrice}
              onChange={(event) =>
                setForm((current) => ({ ...current, targetPrice: event.target.value }))
              }
              placeholder="e.g. 250.00"
            />
          </div>

          <div className="alert-form__field">
            <label htmlFor="alert-direction">Direction</label>
            <select
              id="alert-direction"
              className="form-control"
              value={form.direction}
              onChange={(event) =>
                setForm((current) => ({ ...current, direction: event.target.value }))
              }
            >
              <option value="above">Price rises to or above target</option>
              <option value="below">Price falls to or below target</option>
            </select>
          </div>

          <div className="alert-form__submit">
            <button
              type="submit"
              className="btn btn-primary premium-auth-btn alert-form__button"
              disabled={alertActionLoading}
            >
              {alertActionLoading ? 'Saving…' : 'Create alert'}
            </button>
          </div>
        </form>
      </section>

      <section className="premium-card-block alert-card" aria-labelledby="your-alerts-title">
        <div className="alert-card__head">
          <h2 id="your-alerts-title" className="alert-card__title">Your alerts</h2>
          <FilterPillGroup options={FILTER_OPTIONS} value={filter} onChange={setFilter} />
        </div>

        {visibleAlerts.length ? (
          <div className="alert-list">
            <div className="alert-list__row alert-list__head" aria-hidden="true">
              <span>Symbol</span>
              <span>Direction</span>
              <span>Target</span>
              <span>Status</span>
              <span>Created</span>
              <span>Actions</span>
            </div>
            <ul className="alert-list__body">
              {visibleAlerts.map((alert) => (
                <AlertRow key={alert._id} alert={alert} busy={alertActionLoading} onDelete={handleDelete} />
              ))}
            </ul>
          </div>
        ) : (
          <p className="alert-list__empty">{EMPTY_TEXT[filter]}</p>
        )}
      </section>
    </PremiumPage>
  );
}
