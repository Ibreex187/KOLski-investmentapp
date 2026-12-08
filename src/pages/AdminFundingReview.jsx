import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Check, RefreshCcw, X } from 'lucide-react';
import ErrorState from '../components/common/ErrorState';
import FilterPillGroup from '../components/dashboard/FilterPillGroup';
import PageHero from '../components/dashboard/PageHero';
import PanelActionBar from '../components/dashboard/PanelActionBar';
import SectionPanel from '../components/dashboard/SectionPanel';
import StatusBadge from '../components/dashboard/StatusBadge';
import SummaryStrip from '../components/dashboard/SummaryStrip';
import PremiumPage from '../components/layout/PremiumPage';
import { fetchAdminOverview } from '../features/adminSlice';
import api, { API_ENDPOINTS, getApiErrorMessage } from '../services/api';
import { formatCurrency, formatDateTime } from '../services/formatters';
import { getManualRequestStatusLabel, getManualRequestStatusTone } from '../services/requestStatus';

const PAGE_SIZE = 10;

const KINDS = {
  deposits: {
    path: '/admin/deposits',
    title: 'Deposits review',
    noun: 'deposit',
    idKey: 'deposit_id',
    referenceKey: 'transfer_reference',
    referenceLabel: 'Transfer ref',
    queueKey: 'manual_deposit_queue',
    listUrl: API_ENDPOINTS.admin.deposits,
    approveUrl: API_ENDPOINTS.admin.approveDeposit,
    rejectUrl: API_ENDPOINTS.admin.rejectDeposit,
    approveEffect: 'The amount is credited to the requester\'s cash balance.',
  },
  withdrawals: {
    path: '/admin/withdrawals',
    title: 'Withdrawals review',
    noun: 'withdrawal',
    idKey: 'withdrawal_id',
    referenceKey: 'destination_reference',
    referenceLabel: 'Destination ref',
    queueKey: 'manual_withdrawal_queue',
    listUrl: API_ENDPOINTS.admin.withdrawals,
    approveUrl: API_ENDPOINTS.admin.approveWithdrawal,
    rejectUrl: API_ENDPOINTS.admin.rejectWithdrawal,
    approveEffect: 'The amount is debited from the requester\'s cash balance. Approval fails if their cash no longer covers it.',
  },
};

const statusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Approved' },
  { value: 'failed', label: 'Rejected' },
  { value: 'all', label: 'All' },
];
const allowedStatuses = new Set(statusOptions.map((option) => option.value));

const NOTE_MAX = 500;
const REASON_MIN = 3;
const REASON_MAX = 300;
const SETTLEMENT_MIN = 2;
const SETTLEMENT_MAX = 128;

function validateReview(mode, values) {
  const errors = {};
  const reason = values.reason.trim();
  const settlementRef = values.settlementRef.trim();

  if (mode === 'reject') {
    if (reason.length < REASON_MIN || reason.length > REASON_MAX) {
      errors.reason = `Reason must be between ${REASON_MIN} and ${REASON_MAX} characters.`;
    }
  }

  if (mode === 'approve' && settlementRef && (settlementRef.length < SETTLEMENT_MIN || settlementRef.length > SETTLEMENT_MAX)) {
    errors.settlementRef = `Settlement reference must be between ${SETTLEMENT_MIN} and ${SETTLEMENT_MAX} characters.`;
  }

  if (values.adminNote.length > NOTE_MAX) {
    errors.adminNote = `Admin note cannot exceed ${NOTE_MAX} characters.`;
  }

  return errors;
}

function ReviewForm({ action, config, submitting, onCancel, onSubmit }) {
  const [values, setValues] = useState({ reason: '', adminNote: '', settlementRef: '' });
  const [errors, setErrors] = useState({});
  const { item, mode } = action;
  const isReject = mode === 'reject';
  const requester = item.user?.name || item.user?.email || 'Unknown user';
  const amount = formatCurrency(item.amount, item.currency || 'USD');

  const setField = (field) => (event) => {
    const { value } = event.target;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateReview(mode, values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const body = {};
    if (isReject) body.reason = values.reason.trim();
    if (values.adminNote.trim()) body.admin_note = values.adminNote.trim();
    if (!isReject && values.settlementRef.trim()) body.bank_settlement_ref = values.settlementRef.trim();
    onSubmit(body);
  };

  return (
    <form className="review-dialog__form" onSubmit={handleSubmit} noValidate>
      <h2 id="review-dialog-title">
        {isReject ? `Reject ${config.noun}` : `Approve ${config.noun}`}
      </h2>
      <p className="review-dialog__summary">
        <strong>{amount}</strong> from <strong>{requester}</strong>
        {item.user?.is_demo ? ' (demo account)' : ''}
        <br />
        <span>{config.referenceLabel}: {item[config.referenceKey] || 'Not provided'}</span>
      </p>
      {!isReject ? <p className="review-dialog__note">{config.approveEffect}</p> : null}

      {isReject ? (
        <label className="review-dialog__field">
          <span>Reason (shown to the requester)</span>
          <textarea
            className="form-control"
            rows={3}
            maxLength={REASON_MAX}
            value={values.reason}
            onChange={setField('reason')}
            aria-invalid={Boolean(errors.reason)}
            required
            autoFocus
          />
          <small>{errors.reason || `${values.reason.trim().length}/${REASON_MAX}, at least ${REASON_MIN}`}</small>
        </label>
      ) : (
        <label className="review-dialog__field">
          <span>Bank settlement reference (optional)</span>
          <input
            className="form-control"
            maxLength={SETTLEMENT_MAX}
            value={values.settlementRef}
            onChange={setField('settlementRef')}
            aria-invalid={Boolean(errors.settlementRef)}
            autoFocus
          />
          {errors.settlementRef ? <small>{errors.settlementRef}</small> : null}
        </label>
      )}

      <label className="review-dialog__field">
        <span>Admin note (optional, internal)</span>
        <textarea
          className="form-control"
          rows={2}
          maxLength={NOTE_MAX}
          value={values.adminNote}
          onChange={setField('adminNote')}
          aria-invalid={Boolean(errors.adminNote)}
        />
        {errors.adminNote ? <small>{errors.adminNote}</small> : null}
      </label>

      <div className="panel-actions">
        <button
          type="submit"
          className={`panel-button${isReject ? ' panel-button--danger' : ''}`}
          disabled={submitting}
        >
          {isReject ? <X size={16} /> : <Check size={16} />}
          <span>{submitting ? 'Saving…' : isReject ? 'Reject request' : 'Approve request'}</span>
        </button>
        <button type="button" className="panel-button panel-button--secondary" onClick={onCancel} disabled={submitting}>
          <span>Cancel</span>
        </button>
      </div>
    </form>
  );
}

function ReviewDialog({ action, config, submitting, onCancel, onSubmit }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (action && !dialog.open) dialog.showModal();
    if (!action && dialog.open) dialog.close();
  }, [action]);

  const handleCancel = (event) => {
    // Esc: keep the dialog open while a request is in flight.
    event.preventDefault();
    if (!submitting) onCancel();
  };

  return (
    <dialog ref={dialogRef} className="review-dialog" aria-labelledby="review-dialog-title" onCancel={handleCancel}>
      {action ? (
        <ReviewForm
          key={`${action.mode}-${action.item[config.idKey]}`}
          action={action}
          config={config}
          submitting={submitting}
          onCancel={onCancel}
          onSubmit={onSubmit}
        />
      ) : null}
    </dialog>
  );
}

export default function AdminFundingReview({ kind = 'deposits' }) {
  const config = KINDS[kind] || KINDS.deposits;
  const dispatch = useDispatch();
  const { overview } = useSelector((state) => state.admin);
  const [searchParams, setSearchParams] = useSearchParams();
  const status = allowedStatuses.has(searchParams.get('status')) ? searchParams.get('status') : 'pending';
  const page = Math.max(1, Number(searchParams.get('page') || 1) || 1);

  const [reloadToken, setReloadToken] = useState(0);
  const [result, setResult] = useState({ key: null, items: [], total: 0, pages: 1, error: null });
  const [action, setAction] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const queryKey = `${kind}|${status}|${page}|${reloadToken}`;
  const loading = result.key !== queryKey;

  useEffect(() => {
    let cancelled = false;
    const params = { page, limit: PAGE_SIZE, ...(status !== 'all' ? { status } : {}) };

    api.get(config.listUrl, { params })
      .then(({ data }) => {
        if (cancelled) return;
        const payload = data?.data || {};
        setResult({
          key: queryKey,
          items: Array.isArray(payload.items) ? payload.items : [],
          total: payload.total || 0,
          pages: Math.max(1, payload.pages || 1),
          error: null,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setResult({ key: queryKey, items: [], total: 0, pages: 1, error: getApiErrorMessage(err) });
      });

    return () => {
      cancelled = true;
    };
  }, [config.listUrl, page, status, queryKey]);

  useEffect(() => {
    dispatch(fetchAdminOverview());
  }, [dispatch]);

  const refresh = useCallback(() => {
    setReloadToken((token) => token + 1);
    dispatch(fetchAdminOverview());
  }, [dispatch]);

  const updateQuery = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || (key === 'status' && value === 'pending') || (key === 'page' && Number(value) === 1)) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    setSearchParams(next);
  };

  const handleSubmit = async (body) => {
    if (!action) return;
    const { item, mode } = action;
    const id = item[config.idKey];
    const url = mode === 'approve' ? config.approveUrl(id) : config.rejectUrl(id);

    setSubmitting(true);
    try {
      await api.post(url, body);
      const amount = formatCurrency(item.amount, item.currency || 'USD');
      toast.success(`${amount} ${config.noun} ${mode === 'approve' ? 'approved' : 'rejected'}.`);
      setAction(null);
      refresh();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
      // 409: someone else already reviewed it, or the cash no longer covers a withdrawal.
      // Either way the list is stale, so close the dialog and reload.
      if (err?.response?.status === 409) {
        setAction(null);
        refresh();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const depositPending = overview?.manual_deposit_queue?.pending;
  const withdrawalPending = overview?.manual_withdrawal_queue?.pending;
  const queue = overview?.[config.queueKey];
  const rollout = queue?.rollout;

  const summaryCards = useMemo(
    () => [
      {
        label: 'Pending deposits',
        value: depositPending ?? '—',
        note: 'Awaiting review',
        to: KINDS.deposits.path,
      },
      {
        label: 'Pending withdrawals',
        value: withdrawalPending ?? '—',
        note: 'Awaiting review',
        to: KINDS.withdrawals.path,
      },
      {
        label: 'Matching requests',
        value: loading ? '…' : result.total,
        note: `${statusOptions.find((option) => option.value === status)?.label} ${config.noun}s`,
      },
    ],
    [depositPending, withdrawalPending, loading, result.total, status, config.noun]
  );

  const tabCount = (count) => (typeof count === 'number' ? ` (${count})` : '');

  return (
    <PremiumPage>
      <PageHero
        kicker="Admin"
        title={config.title}
        description={`Approve or reject manual ${config.noun} requests. Each decision is final and is recorded with your account.`}
        compact
        badge={{
          label: 'Pending',
          value: queue?.pending ?? 0,
          caption: `${config.noun}s awaiting review`,
          status: { label: 'Review queue', tone: queue?.pending ? 'warning' : 'positive', live: true },
        }}
      />

      <nav className="admin-review-tabs" aria-label="Review queues">
        <Link
          to={KINDS.deposits.path}
          className={`filter-pill${kind === 'deposits' ? ' is-active' : ''}`}
          aria-current={kind === 'deposits' ? 'page' : undefined}
        >
          Deposits{tabCount(depositPending)}
        </Link>
        <Link
          to={KINDS.withdrawals.path}
          className={`filter-pill${kind === 'withdrawals' ? ' is-active' : ''}`}
          aria-current={kind === 'withdrawals' ? 'page' : undefined}
        >
          Withdrawals{tabCount(withdrawalPending)}
        </Link>
      </nav>

      <SummaryStrip items={summaryCards} />

      {rollout && rollout.enabled === false ? (
        <p className="admin-review-warning" role="status">
          Manual {config.noun}s are switched off ({rollout.reason}). Approve and reject will be refused until they are enabled.
        </p>
      ) : null}

      <SectionPanel
        kicker="Queue"
        title={`${config.noun[0].toUpperCase()}${config.noun.slice(1)} requests`}
        description="Newest first. Approve and reject are available on pending requests only."
        className="funding-panel funding-panel--table"
        status={{ label: loading ? 'Loading' : `${result.items.length} shown`, tone: 'info', live: loading }}
      >
        <FilterPillGroup
          options={statusOptions}
          value={status}
          onChange={(value) => updateQuery({ status: value, page: 1 })}
        />

        <PanelActionBar
          actions={[
            { key: 'refresh', label: 'Refresh', icon: <RefreshCcw size={16} />, onClick: refresh, disabled: loading },
          ]}
        />

        {result.error && !loading ? (
          <ErrorState
            title={`${config.title} unavailable`}
            message={result.error}
            actionLabel="Retry"
            onRetry={refresh}
          />
        ) : (
          <div className="manual-deposits-table admin-review-table" aria-busy={loading}>
            <div className="manual-deposits-table__head">
              <span>Requester</span>
              <span>Amount</span>
              <span>{config.referenceLabel}</span>
              <span>Note</span>
              <span>Submitted</span>
              <span>Status</span>
              <span>Action</span>
            </div>

            {loading && !result.items.length ? (
              <p className="trade-submit-note">Loading requests…</p>
            ) : result.items.length ? (
              result.items.map((item) => (
                <div key={item[config.idKey]} className="manual-deposits-table__row">
                  <span className="admin-review-requester">
                    <strong>{item.user?.name || 'Unknown user'}</strong>
                    <small>{item.user?.email || 'No email'}</small>
                    {item.user?.is_demo ? <StatusBadge label="Demo" tone="info" /> : null}
                  </span>
                  <strong className="manual-request-amount">{formatCurrency(item.amount, item.currency || 'USD')}</strong>
                  <span className="manual-request-reference">{item[config.referenceKey] || 'Not provided'}</span>
                  <span className="admin-review-note">{item.note || '—'}</span>
                  <span className="manual-request-date">{formatDateTime(item.submitted_at || item.created_at)}</span>
                  <span>
                    <StatusBadge
                      label={getManualRequestStatusLabel(item.status)}
                      tone={getManualRequestStatusTone(item.status)}
                      live={item.status === 'pending'}
                    />
                    {item.status === 'failed' && item.rejection_reason ? (
                      <small className="admin-review-reason">{item.rejection_reason}</small>
                    ) : null}
                  </span>
                  {item.status === 'pending' ? (
                    <span className="admin-review-actions">
                      <button
                        type="button"
                        className="mini-action-btn"
                        onClick={() => setAction({ item, mode: 'approve' })}
                      >
                        <Check size={14} />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        className="mini-action-btn mini-action-btn--danger"
                        onClick={() => setAction({ item, mode: 'reject' })}
                      >
                        <X size={14} />
                        <span>Reject</span>
                      </button>
                    </span>
                  ) : (
                    <span className="manual-request-date">
                      {item.reviewed_at ? `Reviewed ${formatDateTime(item.reviewed_at)}` : '—'}
                    </span>
                  )}
                </div>
              ))
            ) : (
              <p className="trade-submit-note">No {config.noun} requests match this filter.</p>
            )}
          </div>
        )}

        <div className="manual-deposits-pagination">
          <button
            type="button"
            className="panel-button panel-button--secondary"
            onClick={() => updateQuery({ page: page - 1 })}
            disabled={page <= 1 || loading}
          >
            Previous
          </button>
          <span>
            Page {page} of {result.pages}
          </span>
          <button
            type="button"
            className="panel-button panel-button--secondary"
            onClick={() => updateQuery({ page: page + 1 })}
            disabled={page >= result.pages || loading}
          >
            Next
          </button>
        </div>
      </SectionPanel>

      <ReviewDialog
        action={action}
        config={config}
        submitting={submitting}
        onCancel={() => setAction(null)}
        onSubmit={handleSubmit}
      />
    </PremiumPage>
  );
}
