import { useEffect, useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import ErrorState from '../components/common/ErrorState';
import PageSkeleton from '../components/common/PageSkeleton';
import { ALERT_SCHEDULE_TEXT } from '../content/alertSchedule';
import { getAlertStatus } from '../features/alertStatus';
import { logoutUser } from '../features/authSlice';
import { clearPortfolioError, fetchPortfolioDashboard } from '../features/portfolioSlice';
import useMediaQuery, { PHONE_QUERY } from '../hooks/useMediaQuery';
import { formatCurrency, formatNumber } from '../services/formatters';
import NewUserView from './dashboard/NewUserView';
import PerformanceChart from './dashboard/PerformanceChart';
import {
  RANGE_KEYS,
  RANGE_LABELS,
  activityLine,
  allocationRows,
  chartRows,
  dashboardView,
  defaultRange,
  rangeAvailability,
  signedCurrency,
  signedPercent,
  toneOf,
} from './dashboard/dashboardState';
import '../styles/dashboard.css';

const dayMonth = (value) => new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const fullDate = (value) => new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const shares = (value) => formatNumber(value, { maximumFractionDigits: 4 });

function Figure({ value, tone, children }) {
  return <span className={`dash-figure dash-figure--${tone || toneOf(value)}`}>{children}</span>;
}

function DemoNotice({ compact }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const createAccount = async () => {
    await dispatch(logoutUser());
    navigate('/register');
  };
  return (
    <div className="dash-notice" role="note">
      <Info size={16} aria-hidden="true" className="dash-notice__icon" />
      <span className="dash-notice__text">
        <strong>Demo account.</strong>{' '}
        {compact ? 'Shared and reset daily.' : 'A shared sample portfolio that resets daily. Other visitors can see your trades.'}
      </span>
      <button type="button" className="dash-link-button" onClick={createAccount}>
        {compact ? 'Create your own →' : 'Create your own account →'}
      </button>
    </div>
  );
}

const NO_HISTORY = 'Not enough history yet';

function RangeButtons({ range, onChange, availability }) {
  return (
    <div className="dash-ranges" role="group" aria-label="Time range">
      {RANGE_KEYS.map((key) => {
        const disabled = !availability[key];
        return (
          <button
            key={key}
            type="button"
            aria-pressed={range === key}
            aria-disabled={disabled || undefined}
            className={disabled ? 'dash-tip' : undefined}
            data-tip={disabled ? NO_HISTORY : undefined}
            onClick={() => { if (!disabled) onChange(key); }}
          >
            {RANGE_LABELS[key]}
            {disabled && <span className="visually-hidden">, {NO_HISTORY.toLowerCase()}</span>}
          </button>
        );
      })}
    </div>
  );
}

// The return for the selected range, and the S&P 500's over the same days.
function rangeFigures(performance, range) {
  const figures = performance?.ranges?.[range] || {};
  return {
    from: figures.from,
    portfolio: figures.portfolio_return_percent,
    benchmark: figures.benchmark_return_percent,
    hasPortfolio: figures.portfolio_return_percent != null,
    hasBenchmark: figures.benchmark_return_percent != null,
  };
}

const sinceText = (figures, range, prefix) => (range === 'ALL' || !figures.from ? `${prefix} you started` : `${prefix} ${dayMonth(figures.from)}`);

function StaleBenchmark({ benchmark }) {
  if (!benchmark?.stale || !benchmark.as_of) return null;
  return <p className="dash-muted dash-small">S&amp;P 500 data as of {fullDate(benchmark.as_of)}</p>;
}

const TWR_NOTE = 'Time-weighted return: excludes the effect of deposits and withdrawals.';

function SummaryCards({ summary, figures, range }) {
  const total = Number(summary.total_value) || 0;
  const cash = Number(summary.cash_balance) || 0;
  return (
    <div className="dash-stats">
      <section className="dash-card dash-stat" aria-label="Total value">
        <span className="dash-stat__label">Total value</span>
        <span className="dash-stat__value">{formatCurrency(total)}</span>
        <Figure value={summary.change_since_last_close}>
          {signedCurrency(summary.change_since_last_close)} ({signedPercent(summary.change_since_last_close_percent)}) since last close
        </Figure>
      </section>
      <section className="dash-card dash-stat" aria-label="Cash">
        <span className="dash-stat__label">Cash</span>
        <span className="dash-stat__value">{formatCurrency(cash)}</span>
        <span className="dash-stat__note">{total > 0 ? ((cash / total) * 100).toFixed(1) : '0.0'}% of portfolio</span>
      </section>
      <section className="dash-card dash-stat" aria-label="Holdings value">
        <span className="dash-stat__label">Holdings value</span>
        <span className="dash-stat__value">{formatCurrency(summary.market_value)}</span>
        <span className="dash-stat__note">
          Cost {formatCurrency(summary.invested)} · <Figure value={summary.unrealized_pnl}>{signedCurrency(summary.unrealized_pnl)} unrealised</Figure>
        </span>
      </section>
      <section className="dash-card dash-stat" aria-label="Return">
        <span className="dash-stat__label dash-stat__label--info">
          {sinceText(figures, range, 'Return since')}
          <span className="dash-info dash-tip" tabIndex={0} role="img" aria-label={TWR_NOTE} data-tip={TWR_NOTE}>
            <Info size={14} aria-hidden="true" />
          </span>
        </span>
        <span className={`dash-stat__value dash-figure--${figures.hasPortfolio ? toneOf(figures.portfolio) : 'flat'}`}>
          {figures.hasPortfolio ? signedPercent(figures.portfolio, 1) : '—'}
        </span>
        <span className="dash-stat__note">
          {figures.hasPortfolio ? `S&P 500: ${figures.hasBenchmark ? signedPercent(figures.benchmark, 1) : 'no data'}` : 'Not enough history yet'}
        </span>
      </section>
    </div>
  );
}

function PhoneSummary({ summary, figures, range }) {
  return (
    <section className="dash-card dash-phone-summary" aria-label="Summary">
      <span className="dash-stat__label">Total value</span>
      <span className="dash-stat__value dash-stat__value--large">{formatCurrency(summary.total_value)}</span>
      <Figure value={summary.change_since_last_close}>
        {signedCurrency(summary.change_since_last_close)} ({signedPercent(summary.change_since_last_close_percent)}) since last close
      </Figure>
      <div className="dash-phone-summary__row">
        <div>
          <span className="dash-stat__label">Cash</span>
          <strong>{formatCurrency(summary.cash_balance)}</strong>
        </div>
        <div>
          <span className="dash-stat__label">{range === 'ALL' || !figures.from ? 'All time' : `Since ${dayMonth(figures.from)}`}</span>
          <strong className={`dash-figure--${figures.hasPortfolio ? toneOf(figures.portfolio) : 'flat'}`}>
            {figures.hasPortfolio ? signedPercent(figures.portfolio, 1) : '—'}
          </strong>
        </div>
        <div>
          <span className="dash-stat__label">S&amp;P 500</span>
          <strong>{figures.hasBenchmark ? signedPercent(figures.benchmark, 1) : '—'}</strong>
        </div>
      </div>
    </section>
  );
}

function PerformanceCard({ performance, range, onRange, availability, figures, isPhone }) {
  const rows = useMemo(() => chartRows(performance, range), [performance, range]);
  const portfolioText = figures.hasPortfolio ? signedPercent(figures.portfolio, 1) : '—';
  const benchmarkText = figures.hasBenchmark ? signedPercent(figures.benchmark, 1) : '—';
  const period = range === 'ALL' ? 'all time' : `the last ${RANGE_LABELS[range]}`;
  const label = `Line chart: your portfolio ${portfolioText} and the S&P 500 ${benchmarkText} over ${period}`;

  return (
    <section className="dash-card dash-performance" aria-labelledby="dash-performance-title">
      <div className="dash-card__head">
        <h2 id="dash-performance-title">Performance</h2>
        <RangeButtons range={range} onChange={onRange} availability={availability} />
      </div>
      <div className="dash-legend">
        <span><span className="dash-legend__line" />{isPhone ? 'You' : `Your portfolio ${portfolioText}`}</span>
        <span><span className="dash-legend__line dash-legend__line--dashed" />{isPhone ? 'SPY' : `S&P 500 (SPY) ${benchmarkText}`}</span>
      </div>
      {rows.length > 1 ? (
        <PerformanceChart rows={rows} height={isPhone ? 180 : 240} compact={isPhone} label={label} />
      ) : (
        <p className="dash-muted dash-empty">Not enough history for this range yet. The chart fills in day by day.</p>
      )}
      <StaleBenchmark benchmark={performance?.benchmark} />
    </section>
  );
}

function AllocationCard({ summary, holdings }) {
  const rows = allocationRows({ cash: Number(summary.cash_balance) || 0, totalValue: Number(summary.total_value) || 0, holdings });
  return (
    <section className="dash-card dash-allocation" aria-labelledby="dash-allocation-title">
      <h2 id="dash-allocation-title">Allocation</h2>
      <div className="dash-allocation__bar" aria-hidden="true">
        {rows.filter((row) => row.percent > 0).map((row) => (
          <span key={row.key} style={{ width: `${row.percent}%`, background: row.colour }} />
        ))}
      </div>
      <ul className="dash-allocation__list">
        {rows.map((row) => (
          <li key={row.key}>
            <span className="dash-swatch" style={{ background: row.colour }} aria-hidden="true" />
            <span className="dash-allocation__label">{row.label}</span>
            <span className="dash-muted">{formatCurrency(row.value)}</span>
            <span className="dash-allocation__percent">{row.percent.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const unpriced = (holding) => holding.price_source === 'average_cost';

// Weight from the same figures as the allocation card, so the two always agree.
const weightOf = (holding, totalValue) => (totalValue > 0 ? ((Number(holding.market_value) || 0) / totalValue) * 100 : 0);

function HoldingsTable({ holdings, totalValue }) {
  return (
    <section className="dash-card dash-card--flush dash-holdings" aria-labelledby="dash-holdings-title">
      <div className="dash-card__head dash-card__head--padded">
        <h2 id="dash-holdings-title">Holdings</h2>
        <Link to="/portfolio">View portfolio →</Link>
      </div>
      <div className="dash-table-scroll">
        <table className="dash-table">
          <thead>
            <tr>
              <th scope="col">Stock</th>
              <th scope="col">Shares</th>
              <th scope="col">Avg cost</th>
              <th scope="col">Price</th>
              <th scope="col">Value</th>
              <th scope="col">Unrealised P/L</th>
              <th scope="col">Weight</th>
            </tr>
          </thead>
          <tbody>
            {holdings.map((holding) => (
              <tr key={holding.symbol}>
                <th scope="row">
                  <span className="dash-stock">
                    <span className="dash-stock__symbol">{holding.symbol}</span>
                    {holding.name && holding.name !== holding.symbol && <span className="dash-stock__name">{holding.name}</span>}
                  </span>
                </th>
                <td>{shares(holding.shares)}</td>
                <td>{formatCurrency(holding.average_price)}</td>
                <td>{unpriced(holding) ? <span className="dash-muted">Price unavailable</span> : formatCurrency(holding.live_price)}</td>
                <td>{formatCurrency(holding.market_value)}</td>
                <td>
                  {unpriced(holding) ? (
                    <span className="dash-muted">—</span>
                  ) : (
                    <Figure value={holding.unrealized_pnl}>
                      {signedCurrency(holding.unrealized_pnl)} ({signedPercent(holding.unrealized_pnl_percent, 1)})
                    </Figure>
                  )}
                </td>
                <td>{weightOf(holding, totalValue).toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const PHONE_HOLDINGS = 3;

function PhoneHoldings({ holdings }) {
  return (
    <section className="dash-card dash-phone-holdings" aria-labelledby="dash-phone-holdings-title">
      <div className="dash-card__head">
        <h2 id="dash-phone-holdings-title">Holdings</h2>
        <Link to="/portfolio">All {holdings.length} →</Link>
      </div>
      <ul>
        {holdings.slice(0, PHONE_HOLDINGS).map((holding) => (
          <li key={holding.symbol}>
            <span className="dash-stock">
              <span className="dash-stock__symbol">{holding.symbol}</span>
              <span className="dash-stock__name">{shares(holding.shares)} {Number(holding.shares) === 1 ? 'share' : 'shares'}</span>
            </span>
            <span className="dash-phone-holdings__figures">
              <span>{formatCurrency(holding.market_value)}</span>
              {unpriced(holding) ? (
                <span className="dash-muted dash-small">Price unavailable</span>
              ) : (
                <Figure value={holding.unrealized_pnl}>{signedPercent(holding.unrealized_pnl_percent, 1)}</Figure>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function alertStatusText(alert) {
  const status = getAlertStatus(alert);
  if (status === 'triggered') return alert.triggeredAt ? `Triggered ${dayMonth(alert.triggeredAt)}` : 'Triggered';
  return status === 'disabled' ? 'Disabled' : 'Active';
}

function AlertsCard({ alerts }) {
  const shown = (alerts || []).slice(0, 3);
  return (
    <section className="dash-card dash-list-card" aria-labelledby="dash-alerts-title">
      <div className="dash-card__head">
        <h2 id="dash-alerts-title">Price alerts</h2>
        <Link to="/alerts">Manage →</Link>
      </div>
      {shown.length ? (
        <ul className="dash-rows">
          {shown.map((alert) => (
            <li key={alert._id || `${alert.symbol}-${alert.target_price}-${alert.direction}`}>
              <span className="dash-rows__symbol">{alert.symbol}</span>
              <span className="dash-rows__main">{alert.direction === 'below' ? 'Below' : 'Above'} {formatCurrency(alert.target_price)}</span>
              <span className={`dash-badge dash-badge--${getAlertStatus(alert)}`}>{alertStatusText(alert)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="dash-muted">No price alerts yet.</p>
      )}
      <p className="dash-muted dash-small">{ALERT_SCHEDULE_TEXT}</p>
    </section>
  );
}

function ActivityCard({ transactions }) {
  const shown = (transactions || []).slice(0, 3);
  return (
    <section className="dash-card dash-list-card" aria-labelledby="dash-activity-title">
      <div className="dash-card__head">
        <h2 id="dash-activity-title">Recent activity</h2>
        <Link to="/history">History →</Link>
      </div>
      {shown.length ? (
        <ul className="dash-rows">
          {shown.map((tx, index) => {
            const line = activityLine(tx);
            const amount = Math.abs(Number(line.amount) || 0);
            return (
              <li key={tx._id || `${tx.created_at}-${index}`}>
                <span className="dash-rows__main">{line.text}</span>
                {line.sign ? (
                  <span className={`dash-figure--${line.sign > 0 ? 'gain' : 'flat'}`}>{signedCurrency(line.sign * amount)}</span>
                ) : (
                  <span className="dash-muted">{formatCurrency(amount)}</span>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="dash-muted">No activity yet.</p>
      )}
    </section>
  );
}

function PopulatedView({ dashboard, isDemo, isPhone }) {
  const summary = dashboard.summary || {};
  const holdings = dashboard.holdings || [];
  const performance = dashboard.performance || {};
  const availability = rangeAvailability(performance);
  const [range, setRange] = useState(() => defaultRange(availability));
  const figures = rangeFigures(performance, range);

  if (isPhone) {
    return (
      <div className="dash dash--phone">
        {isDemo && <DemoNotice compact />}
        <PhoneSummary summary={summary} figures={figures} range={range} />
        <PerformanceCard performance={performance} range={range} onRange={setRange} availability={availability} figures={figures} isPhone />
        <PhoneHoldings holdings={holdings} />
        <AlertsCard alerts={dashboard.alerts?.recent} />
        <ActivityCard transactions={dashboard.recent_transactions} />
      </div>
    );
  }

  return (
    <div className="dash">
      {isDemo && <DemoNotice />}
      <SummaryCards summary={summary} figures={figures} range={range} />
      <div className="dash-row dash-row--chart">
        <PerformanceCard performance={performance} range={range} onRange={setRange} availability={availability} figures={figures} />
        <AllocationCard summary={summary} holdings={holdings} />
      </div>
      <div className="dash-row dash-row--lists">
        <HoldingsTable holdings={holdings} totalValue={Number(summary.total_value) || 0} />
        <div className="dash-stack">
          <AlertsCard alerts={dashboard.alerts?.recent} />
          <ActivityCard transactions={dashboard.recent_transactions} />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard({ isLoading = false }) {
  const dispatch = useDispatch();
  const { dashboard, dashboardLoading, error } = useSelector((state) => state.portfolio);
  const user = useSelector((state) => state.auth.user);
  const isPhone = useMediaQuery(PHONE_QUERY);

  useEffect(() => {
    if (!dashboard && !dashboardLoading) {
      dispatch(fetchPortfolioDashboard());
    }
  }, [dashboard, dashboardLoading, dispatch]);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  const view = isLoading ? 'loading' : dashboardView({ dashboard, loading: dashboardLoading, error });

  if (view === 'loading') return <PageSkeleton variant="dashboard" />;

  if (view === 'error') {
    return (
      <ErrorState
        title="Dashboard unavailable"
        message={error}
        actionLabel="Reload dashboard"
        onRetry={() => {
          dispatch(clearPortfolioError());
          dispatch(fetchPortfolioDashboard());
        }}
      />
    );
  }

  if (view === 'new-user') {
    return (
      <NewUserView
        user={user}
        cash={Number(dashboard.summary?.cash_balance) || 0}
        pendingDeposits={Number(dashboard.funding?.pending_deposits) || 0}
      />
    );
  }

  return <PopulatedView dashboard={dashboard} isDemo={Boolean(user?.isDemo)} isPhone={isPhone} />;
}
