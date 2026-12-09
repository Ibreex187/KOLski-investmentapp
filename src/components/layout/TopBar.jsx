import { useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpDown, Bell, ChevronDown, LogOut, MonitorSmartphone, Search, User } from 'lucide-react';
import BrandMark from './BrandMark';
import { displayNameOf } from './appNav';

const initialOf = (user) => String(user?.name || user?.username || user?.email || '?').trim().charAt(0).toUpperCase();

function AccountMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    rootRef.current?.querySelector('[role="menuitem"]')?.focus();
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Arrow keys move between items, as in a menu.
  const onMenuKeyDown = (event) => {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const items = [...rootRef.current.querySelectorAll('[role="menuitem"]')];
    const index = items.indexOf(document.activeElement);
    const next = event.key === 'ArrowDown' ? (index + 1) % items.length : (index - 1 + items.length) % items.length;
    items[next]?.focus();
  };

  const close = () => setOpen(false);

  return (
    <div className="shell-account" ref={rootRef}>
      <button
        type="button"
        ref={buttonRef}
        className="shell-button shell-account__button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="shell-avatar" aria-hidden="true">{initialOf(user)}</span>
        <span className="shell-account__name">{displayNameOf(user)}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open ? (
        <div className="shell-menu" role="menu" id={menuId} aria-label="Account" onKeyDown={onMenuKeyDown}>
          <Link role="menuitem" to="/account" className="shell-menu__item" onClick={close}>
            <User size={16} aria-hidden="true" />Profile
          </Link>
          <Link role="menuitem" to="/sessions" className="shell-menu__item" onClick={close}>
            <MonitorSmartphone size={16} aria-hidden="true" />Sessions
          </Link>
          <button role="menuitem" type="button" className="shell-menu__item" onClick={() => { close(); onLogout(); }}>
            <LogOut size={16} aria-hidden="true" />Log out
          </button>
        </div>
      ) : null}
    </div>
  );
}

// Desktop: title (the page's h1), stock search, Trade, account menu.
// Phone (<768px): brand, title, search icon and notifications bell.
export default function TopBar({ title, user, unreadCount = 0, onLogout }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const searchId = useId();

  const onSearch = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/market/search?q=${encodeURIComponent(trimmed)}` : '/market/search');
  };

  return (
    <header className="shell-topbar">
      <span className="shell-topbar__brand"><BrandMark size={30} /></span>
      <h1 className="shell-title">{title}</h1>

      <form className="shell-search" role="search" onSubmit={onSearch}>
        <Search size={16} aria-hidden="true" />
        <label htmlFor={searchId} className="visually-hidden">Search stocks</label>
        <input
          id={searchId}
          type="search"
          placeholder="Search stocks, e.g. AAPL"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </form>

      <Link to="/trade" className="shell-button shell-button--primary shell-topbar__trade">
        <ArrowUpDown size={16} aria-hidden="true" />Trade
      </Link>

      <span className="shell-topbar__account"><AccountMenu user={user} onLogout={onLogout} /></span>

      <Link to="/market/search" className="shell-icon-button shell-topbar__phone" aria-label="Search stocks">
        <Search size={20} aria-hidden="true" />
      </Link>
      <Link
        to="/notifications"
        className="shell-icon-button shell-topbar__phone"
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
      >
        <Bell size={20} aria-hidden="true" />
        {unreadCount ? <span className="shell-dot" aria-hidden="true" /> : null}
      </Link>
    </header>
  );
}
