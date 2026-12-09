import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowUpDown,
  BarChart3,
  Bell,
  BookOpen,
  Clock,
  Inbox,
  Landmark,
  LayoutDashboard,
  LineChart,
  Lock,
  MonitorSmartphone,
  PieChart,
  ScrollText,
  Shield,
  Star,
  User,
  Users,
} from 'lucide-react';

// The logged-in navigation, grouped as in docs/design/dashboard-desktop.html. Every route
// in App.jsx keeps its path; only some labels changed ("Account" is "Profile", "Alerts" is
// "Price alerts"). `badge: 'unread'` shows the unread notification count.
export const navGroups = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/portfolio', label: 'Portfolio', icon: PieChart, end: true },
      { to: '/portfolio/analytics', label: 'Analytics', icon: BarChart3, end: true },
    ],
  },
  {
    label: 'Trading',
    items: [
      { to: '/trade', label: 'Trade', icon: ArrowUpDown, end: true },
      { to: '/watchlist', label: 'Watchlist', icon: Star, end: true },
      { to: '/market', label: 'Market', icon: LineChart },
    ],
  },
  {
    label: 'Money',
    items: [
      { to: '/deposits', label: 'Deposits', icon: ArrowDownToLine },
      { to: '/withdrawals', label: 'Withdrawals', icon: ArrowUpFromLine },
      { to: '/history', label: 'History', icon: Clock },
    ],
  },
  {
    label: 'Activity',
    items: [
      { to: '/alerts', label: 'Price alerts', icon: Bell },
      { to: '/notifications', label: 'Notifications', icon: Inbox, badge: 'unread' },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/account', label: 'Profile', icon: User },
      { to: '/sessions', label: 'Sessions', icon: MonitorSmartphone },
    ],
  },
];

// Admins only. "Funding review" opens the deposit queue; its page links to withdrawals.
export const adminNavGroup = {
  label: 'Admin',
  items: [
    { to: '/admin', label: 'Overview', icon: Shield, end: true },
    { to: '/admin/deposits', label: 'Funding review', icon: Landmark, match: ['/admin/deposits', '/admin/withdrawals'] },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/transactions', label: 'Transactions', icon: ScrollText },
    { to: '/admin/alerts', label: 'Alerts', icon: Bell },
    { to: '/admin/security', label: 'Security', icon: Lock },
    { to: '/admin/docs', label: 'API docs', icon: BookOpen },
  ],
};

export const isAdminUser = (user) => user?.role === 'admin';

export function navGroupsFor(user) {
  return isAdminUser(user) ? [...navGroups, adminNavGroup] : navGroups;
}

// Phone bottom tabs; everything else is in the "More" sheet.
export const bottomTabPaths = ['/dashboard', '/portfolio', '/trade', '/watchlist'];
export const bottomTabLabels = { '/dashboard': 'Home' };

export function moreSheetGroups(user) {
  return navGroupsFor(user)
    .map((group) => ({ ...group, items: group.items.filter((item) => !bottomTabPaths.includes(item.to)) }))
    .filter((group) => group.items.length);
}

export const allNavItems = (user) => navGroupsFor(user).flatMap((group) => group.items);

// Page titles for the top bar (the page's only h1), most specific first.
const TITLES = [
  [/^\/dashboard$/, 'Dashboard'],
  [/^\/portfolio\/analytics$/, 'Analytics'],
  [/^\/portfolio$/, 'Portfolio'],
  [/^\/trade$/, 'Trade'],
  [/^\/watchlist$/, 'Watchlist'],
  [/^\/market\/search$/, 'Search'],
  [/^\/market\/([^/]+)\/history$/, (m) => `${decodeURIComponent(m[1]).toUpperCase()} chart`],
  [/^\/market\/([^/]+)$/, (m) => decodeURIComponent(m[1]).toUpperCase()],
  [/^\/market$/, 'Market'],
  [/^\/deposits$/, 'Deposits'],
  [/^\/withdrawals$/, 'Withdrawals'],
  [/^\/history$/, 'History'],
  [/^\/alerts$/, 'Price alerts'],
  [/^\/notifications$/, 'Notifications'],
  [/^\/account$/, 'Profile'],
  [/^\/sessions$/, 'Sessions'],
  [/^\/admin$/, 'Admin overview'],
  [/^\/admin\/deposits$/, 'Deposit review'],
  [/^\/admin\/withdrawals$/, 'Withdrawal review'],
  [/^\/admin\/users$/, 'Users'],
  [/^\/admin\/transactions$/, 'Transactions'],
  [/^\/admin\/alerts$/, 'Alerts'],
  [/^\/admin\/security$/, 'Security'],
  [/^\/admin\/docs$/, 'API docs'],
];

export function pageTitleFor(pathname = '') {
  const path = pathname.replace(/\/+$/, '') || '/';
  for (const [pattern, title] of TITLES) {
    const match = path.match(pattern);
    if (match) return typeof title === 'function' ? title(match) : title;
  }
  return 'KOLski';
}

export function isItemActive(item, pathname) {
  const paths = item.match || [item.to];
  return paths.some((path) => (item.end && !item.match ? pathname === path : pathname === path || pathname.startsWith(`${path}/`)));
}

// The name on the account button.
export const displayNameOf = (user) => (user?.isDemo ? 'Demo account' : user?.name || user?.username || 'Account');
