import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../services/formatters';
import { onboardingSteps } from './dashboardState';

const STEP_COPY = {
  verify: {
    title: 'Verify your email',
    body: 'Confirm the code we emailed you so we can reach you about your account.',
    action: { to: '/verify-email', label: 'Verify email' },
  },
  funding: {
    title: 'Request virtual cash',
    body: 'Ask for an amount to start with. An admin approves it, the way a broker checks a deposit.',
    action: { to: '/deposits', label: 'Request virtual cash' },
    pending: 'Pending approval. You will get a notification when an admin has reviewed it.',
  },
  trade: {
    title: 'Make your first trade',
    body: 'Search for a stock and buy at the live price once your cash arrives. Your dashboard fills in from then on.',
    activeBody: 'Your cash has arrived. Search for a stock and buy at the live price. Your dashboard fills in from then on.',
    action: { to: '/trade', label: 'Make a trade' },
  },
};

function StepMarker({ state, number }) {
  if (state === 'done') {
    return <span className="dash-step__marker dash-step__marker--done"><Check size={16} aria-hidden="true" /></span>;
  }
  return <span className={`dash-step__marker dash-step__marker--${state}`} aria-hidden="true">{number}</span>;
}

const STATE_TEXT = { done: 'Done', pending: 'Pending approval', upcoming: 'Not yet', active: 'To do' };

// No holdings yet: three steps to a first trade. Cash appears above them once it has arrived.
export default function NewUserView({ user, cash = 0, pendingDeposits = 0 }) {
  const steps = onboardingSteps({ user, cash, pendingDeposits });
  const hasCash = Number(cash) > 0;

  return (
    <div className="dash dash--new">
      {hasCash && (
        <section className="dash-card dash-stat dash-new__cash" aria-label="Cash">
          <span className="dash-stat__label">Cash</span>
          <span className="dash-stat__value">{formatCurrency(cash)}</span>
          <span className="dash-stat__note">Ready to invest</span>
        </section>
      )}

      <section className="dash-card dash-welcome" aria-labelledby="dash-welcome-title">
        <div className="dash-welcome__head">
          <h2 id="dash-welcome-title">Welcome to KOLski</h2>
          <p>Three steps to your first trade. Everything here uses virtual cash, so nothing you do costs real money.</p>
        </div>
        <ol className="dash-steps">
          {steps.map((step, index) => {
            const copy = STEP_COPY[step.key];
            return (
              <li key={step.key} className={`dash-step dash-step--${step.state}`} data-step={step.key} data-state={step.state}>
                <StepMarker state={step.state} number={index + 1} />
                <div className="dash-step__body">
                  <span className="dash-step__title">
                    {copy.title}
                    <span className="visually-hidden">: {STATE_TEXT[step.state]}</span>
                  </span>
                  {step.state === 'done' && <span className="dash-step__note">Done</span>}
                  {step.state === 'pending' && <span className="dash-step__note">{copy.pending}</span>}
                  {(step.state === 'active' || step.state === 'upcoming') && <span className="dash-step__text">{(step.state === 'active' && copy.activeBody) || copy.body}</span>}
                  {step.state === 'active' && (
                    <Link className="shell-button shell-button--primary dash-step__action" to={copy.action.to}>
                      {copy.action.label}
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {!hasCash && (
        <p className="dash-new__aside">
          Waiting for approval? <Link to="/market">Browse the market</Link> or <Link to="/watchlist">start a watchlist</Link>.
        </p>
      )}
    </div>
  );
}
