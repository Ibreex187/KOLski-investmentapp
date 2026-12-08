import { Link } from 'react-router-dom';
import useDemoLogin from './useDemoLogin';

function FooterLink({ link, onDemo, startingDemo }) {
  if (link.demo) {
    return (
      <button type="button" className="landing-footer__link" onClick={onDemo} disabled={startingDemo}>
        {startingDemo ? 'Starting demo…' : link.label}
      </button>
    );
  }

  if (link.href) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer">
        {link.label}
      </a>
    );
  }

  return <Link to={link.to}>{link.label}</Link>;
}

export default function FooterSection({ columns = [] }) {
  const { startDemo, startingDemo } = useDemoLogin();

  return (
    <footer className="landing-footer premium-card-block">
      <div className="landing-footer__main">
        <div className="landing-footer__brand">
          <strong>KOLski</strong>
          <p>Paper trading with real market data. A portfolio project by Yusuf Ibrahim Kolade.</p>
        </div>

        <div className="landing-footer__links">
          {columns.map((group) => (
            <div key={group.title} className="landing-footer__group">
              <strong>{group.title}</strong>
              <div>
                {group.links.map((link) => (
                  <FooterLink key={link.label} link={link} onDemo={startDemo} startingDemo={startingDemo} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="landing-footer__legal">
        © 2026 Yusuf Ibrahim Kolade. KOLski is a demo; nothing here is financial advice.
      </p>
    </footer>
  );
}
