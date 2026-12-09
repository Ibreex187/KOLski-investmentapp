import { useCallback, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { logoutUser } from '../../features/authSlice';
import { fetchNotifications } from '../../features/notificationsSlice';
import PhoneNav from './PhoneNav';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { pageTitleFor } from './appNav';
import '../../styles/shell.css';

// The logged-in app shell: sidebar and top bar on desktop; top bar and bottom tabs on
// phones (<768px). The top bar holds the page's only h1.
export default function Layout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = useSelector((state) => state.auth.user);
  const notifications = useSelector((state) => state.notifications?.items);
  const unreadCount = useMemo(() => (notifications || []).filter((item) => !item.read).length, [notifications]);
  const title = pageTitleFor(pathname);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  useEffect(() => {
    document.title = `${title} · KOLski`;
  }, [title]);

  const onLogout = useCallback(async () => {
    await dispatch(logoutUser());
    navigate('/login', { replace: true });
  }, [dispatch, navigate]);

  return (
    <div className="shell">
      <a className="shell-skip" href="#main-content">Skip to content</a>
      <Sidebar user={user} unreadCount={unreadCount} onLogout={onLogout} />
      <div className="shell-main">
        <TopBar title={title} user={user} unreadCount={unreadCount} onLogout={onLogout} />
        <main id="main-content" className="shell-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
      <PhoneNav user={user} unreadCount={unreadCount} onLogout={onLogout} />
    </div>
  );
}
