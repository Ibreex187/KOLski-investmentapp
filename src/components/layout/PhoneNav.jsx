import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import {
  allNavItems,
  bottomTabLabels,
  bottomTabPaths,
  isItemActive,
  moreSheetGroups,
} from './appNav';

// The "More" sheet: every item that is not a bottom tab, Admin included for admins.
function MoreSheet({ user, unreadCount, onClose, onLogout }) {
  const { pathname } = useLocation();
  const sheetRef = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    sheetRef.current?.querySelector('a, button')?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;
      // Keep focus inside the sheet while it is open.
      const focusable = [...sheetRef.current.querySelectorAll('a, button')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previous?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="shell-sheet-backdrop" onClick={onClose}>
      <div
        className="shell-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="More"
        ref={sheetRef}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="shell-sheet__head">
          <span>More</span>
          <button type="button" className="shell-icon-button" aria-label="Close" onClick={onClose}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {moreSheetGroups(user).map((group) => (
          <div key={group.label} className="shell-sheet__group">
            <span className="shell-nav-group__label">{group.label}</span>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item, pathname);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`shell-nav-link${active ? ' is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={onClose}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span className="shell-nav-link__label">{item.label}</span>
                  {item.badge === 'unread' && unreadCount > 0 ? <span className="shell-count">{unreadCount}<span className="visually-hidden"> unread</span></span> : null}
                </Link>
              );
            })}
          </div>
        ))}
        <button type="button" className="shell-nav-link shell-logout" onClick={() => { onClose(); onLogout(); }}>
          <LogOut size={18} aria-hidden="true" />
          <span className="shell-nav-link__label">Log out</span>
        </button>
      </div>
    </div>
  );
}

// Phone bottom tabs (<768px): Home, Portfolio, Trade, Watchlist, More.
export default function PhoneNav({ user, unreadCount = 0, onLogout }) {
  const { pathname } = useLocation();
  // Open only on the page it was opened from, so navigating closes it.
  const [openAt, setOpenAt] = useState(null);
  const moreOpen = openAt === pathname;
  const closeMore = useCallback(() => setOpenAt(null), []);
  const items = allNavItems(user);
  const tabs = bottomTabPaths.map((path) => items.find((item) => item.to === path)).filter(Boolean);
  const tabActive = tabs.some((item) => isItemActive(item, pathname));

  return (
    <>
      <nav className="shell-tabs" aria-label="Main">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item, pathname);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`shell-tab${active ? ' is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{bottomTabLabels[item.to] || item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          className={`shell-tab${!tabActive ? ' is-active' : ''}`}
          aria-haspopup="dialog"
          aria-expanded={moreOpen}
          onClick={() => setOpenAt(pathname)}
        >
          <Menu size={20} aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>
      {moreOpen ? (
        <MoreSheet user={user} unreadCount={unreadCount} onClose={closeMore} onLogout={onLogout} />
      ) : null}
    </>
  );
}
