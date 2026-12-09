// Public header (landing, log in, register). The logged-in navigation is in appNav.js.
const BRAND_SUBTITLE = 'Paper trading with real market data';

export const landingNavItems = [
  { to: '/', label: 'Home', end: true },
  { to: '/login', label: 'Log in' },
  { to: '/register', label: 'Create account' },
];

export const publicNavbarConfig = {
  brandText: 'KOLski',
  subtitle: BRAND_SUBTITLE,
};
