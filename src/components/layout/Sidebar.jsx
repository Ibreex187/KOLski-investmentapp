import { Link, useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import BrandMark from './BrandMark';
import { isItemActive, navGroupsFor } from './appNav';

// Desktop sidebar (240px, hidden under 768px), grouped as in docs/design/dashboard-desktop.html.
export default function Sidebar({ user, unreadCount = 0, onLogout }) {
  const { pathname } = useLocation();

  return (
    <nav className="shell-sidebar" aria-label="Main">
      <Link to="/dashboard" className="shell-brand">
        <BrandMark />
        <span>KOLski</span>
      </Link>

      {navGroupsFor(user).map((group) => (
        <div key={group.label} className="shell-nav-group">
          <span className="shell-nav-group__label" id={`nav-${group.label}`}>{group.label}</span>
          <ul aria-labelledby={`nav-${group.label}`}>
            {group.items.map((item) => {
              const active = isItemActive(item, pathname);
              const Icon = item.icon;
              const showCount = item.badge === 'unread' && unreadCount > 0;
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className={`shell-nav-link${active ? ' is-active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span className="shell-nav-link__label">{item.label}</span>
                    {showCount ? (
                      <span className="shell-count">
                        {unreadCount > 99 ? '99+' : unreadCount}
                        <span className="visually-hidden"> unread</span>
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      <button type="button" className="shell-nav-link shell-logout" onClick={onLogout}>
        <LogOut size={18} aria-hidden="true" />
        <span className="shell-nav-link__label">Log out</span>
      </button>
    </nav>
  );
}
