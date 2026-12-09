import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ExternalLink, Menu, TrendingUp, X } from 'lucide-react';

// Header for the public pages (landing, log in, register). Logged-in pages use the app
// shell (Layout: Sidebar, TopBar, PhoneNav) instead.
export default function Navbar({
  brandText = 'KOLski',
  subtitle = '',
  navItems = [],
  metaLink = null,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const safeNavItems = Array.isArray(navItems) ? navItems.filter((item) => item?.to && item?.label) : [];
  const close = () => setIsOpen(false);

  return (
    <header className="app-navbar app-navbar--public">
      <div className="nav-surface nav-surface--public">
        <div className="nav-top-row">
          <NavLink to="/" className="nav-brand" onClick={close}>
            <span className="brand-badge">
              <TrendingUp size={20} />
            </span>
            <span className="brand-copy">
              <strong>{brandText}</strong>
              {subtitle ? <small>{subtitle}</small> : null}
            </span>
          </NavLink>

          <div className="nav-meta">
            {metaLink?.href ? (
              <a className="nav-meta-link" href={metaLink.href} target="_blank" rel="noopener noreferrer">
                <span>{metaLink.label}</span>
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            ) : null}

            <button
              type="button"
              className="nav-toggle"
              onClick={() => setIsOpen((open) => !open)}
              aria-label="Toggle navigation"
              aria-expanded={isOpen}
            >
              {isOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {safeNavItems.length ? (
          <div className={`nav-lower-row ${isOpen ? 'is-open' : ''}`}>
            <nav className="nav-links" aria-label="Primary navigation">
              {safeNavItems.map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={close}
                  className={({ isActive }) => `nav-link-modern ${isActive ? 'active' : ''}`}
                >
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        ) : null}
      </div>
    </header>
  );
}
