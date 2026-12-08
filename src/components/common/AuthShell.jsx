import { Link } from 'react-router-dom';
import { Check, TrendingUp } from 'lucide-react';
import Navbar from '../layout/Navbar';
import { landingNavItems, publicNavbarConfig } from '../layout/navbarConfig';

export default function AuthShell({
  kicker,
  title,
  description,
  checklist = [],
  highlights = [],
  formSubtitle,
  footerText,
  footerLinkTo,
  footerLinkLabel,
  children,
}) {
  return (
    <div className="auth-wrapper premium-auth-shell auth-shell-with-nav">
      <div className="auth-shell-frame">
        <Navbar {...publicNavbarConfig} navItems={landingNavItems} />

        <section className="auth-showcase" aria-label="Account access layout">
          <div className="auth-copy-card auth-showcase__panel">
            <span className="page-kicker">{kicker}</span>
            <h1>{title}</h1>
            <p>{description}</p>

            {checklist.length ? (
              <ul className="auth-checklist">
                {checklist.map((item) => (
                  <li key={item}>
                    <Check size={16} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {highlights.length ? (
              <div className="auth-feature-list">
                {highlights.map((item) => (
                  <div key={item.title}>
                    <strong>{item.title}</strong>
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="auth-form-rail">
            <div className="auth-card premium-auth-card">
              <div className="text-center mb-4">
                <div className="auth-logo d-flex align-items-center justify-content-center gap-2">
                  <TrendingUp size={28} />
                  <span>KOLski</span>
                </div>
                {formSubtitle ? <p className="mt-2 mb-0 auth-subcopy">{formSubtitle}</p> : null}
              </div>

              {children}

              <hr className="divider" />

              <p className="text-center mb-0 auth-footer-copy">
                {footerText}{' '}
                <Link to={footerLinkTo} className="auth-footer-link">
                  {footerLinkLabel}
                </Link>
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
