export const tradeContent = {
  hero: {
    kicker: 'Execution',
  },
  insight: {
    title: 'Quick trade insight',
    status: { label: 'Live', tone: 'warning', live: true },
  },
  checklist: [
    { text: 'Momentum remains favorable for selected high-conviction setups.', status: { label: 'Active', tone: 'positive' } },
    { text: 'Risk stays within your preferred position-sizing range.', status: { label: 'Checked', tone: 'info' } },
    { text: 'Wait for stronger confirmation before entering low-volume moves.', status: { label: 'Caution', tone: 'warning' } },
  ],
};

export const accountContent = {
  hero: {
    kicker: 'Profile',
    title: 'Account Center',
    description: 'Your profile details and email verification status.',
  },
  checklist: [
    { text: 'Keep your email verified to unlock the full sign-in flow.', status: { label: 'Recommended', tone: 'info' } },
    { text: 'Review active sessions regularly and revoke devices you do not recognize.', status: { label: 'Security', tone: 'warning' } },
    { text: 'Your account details stay synchronized across your active sessions.', status: { label: 'Live sync', tone: 'positive', live: true } },
  ],
};

export const sessionsContent = {
  hero: {
    kicker: 'Security',
    title: 'Active Sessions',
    description: 'Inspect current device sessions, revoke stale access, and keep your account footprint under control.',
  },
  checklist: [
    { text: 'The most recently used session usually reflects your current device activity.', status: { label: 'Tip', tone: 'neutral' } },
    { text: 'Use logout-all if you suspect a shared or compromised device.', status: { label: 'Important', tone: 'warning' } },
    { text: 'Session activity updates live so you can quickly spot unfamiliar access.', status: { label: 'Live monitoring', tone: 'positive', live: true } },
  ],
};
