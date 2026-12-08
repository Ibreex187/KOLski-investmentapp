import { Link } from 'react-router-dom';
import { ArrowRight, PlayCircle } from 'lucide-react';
import useDemoLogin from './useDemoLogin';

export default function CtaSection() {
  const { startDemo, startingDemo } = useDemoLogin();

  return (
    <section className="landing-section" aria-labelledby="landing-cta-title">
      <div className="landing-cta premium-card-block">
        <h2 id="landing-cta-title">See it working in under a minute.</h2>
        <p>Open the demo portfolio, or create your own account.</p>
        <div className="landing-actions landing-actions--center">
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
      </div>
    </section>
  );
}
