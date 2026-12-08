import { Link } from 'react-router-dom';
import { ArrowRight, Check, PlayCircle } from 'lucide-react';
import useDemoLogin from './useDemoLogin';

export default function HeroSection({ checklist = [] }) {
  const { startDemo, startingDemo } = useDemoLogin();

  return (
    <div className="landing-hero__copy">
      <span className="page-kicker">Paper trading · Real market data</span>
      <h1>Practise investing with real market prices.</h1>
      <p>
        Buy and sell stocks with a virtual balance, track your returns against the S&amp;P 500,
        and get an email when a price hits your target. No real money involved.
      </p>

      <div className="landing-actions">
        <button
          type="button"
          className="landing-btn landing-btn--primary"
          onClick={startDemo}
          disabled={startingDemo}
        >
          <PlayCircle size={18} />
          <span>{startingDemo ? 'Starting demo…' : 'Try the live demo'}</span>
        </button>

        <Link to="/register" className="landing-btn landing-btn--secondary">
          <span>Create account</span>
          <ArrowRight size={18} />
        </Link>
      </div>

      <p className="landing-hero__demo-note">
        No sign-up needed. The demo is a shared sample portfolio that resets every day.
      </p>

      <ul className="landing-points">
        {checklist.map((item) => (
          <li key={item}>
            <Check size={16} aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
