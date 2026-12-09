import {
  Bell,
  LineChart,
  ShieldCheck,
  TrendingUp,
  Wallet,
  Landmark,
} from 'lucide-react';
import dashboardScreenshot from '../assets/landing/02-dashboard.webp';
import portfolioScreenshot from '../assets/landing/03-portfolio.webp';
import tradeScreenshot from '../assets/landing/05-trade.webp';

export const links = {
  frontendCode: 'https://github.com/Ibreex187/KOLski-investmentapp',
  backendCode: 'https://github.com/Ibreex187/KOLski-investmentBackend',
  apiSpec: 'https://ko-lski-investment-backend.vercel.app/api/v1/docs/openapi.json',
  githubProfile: 'https://github.com/Ibreex187',
  linkedIn: 'https://www.linkedin.com/in/yusuf-ibrahim-45a328336',
};

export const heroChecklist = [
  'Live quotes and a buy/sell ticket that shows the cost before you confirm',
  'Portfolio performance compared with the S&P 500',
  'Price alerts by email, and a CSV export of every trade',
];

// Screenshots of the demo account (1440 × 900).
export const previewScreens = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    src: dashboardScreenshot,
    alt: 'KOLski dashboard for the demo account, showing total value, cash, holdings value and the return compared with the S&P 500, a performance chart, allocation, holdings and price alerts.',
  },
  {
    key: 'portfolio',
    label: 'Portfolio',
    src: portfolioScreenshot,
    alt: 'KOLski portfolio page for the demo account, showing total value, market value, open holdings and unrealised profit or loss, account balances, and the current holdings table.',
  },
  {
    key: 'trade',
    label: 'Trade',
    src: tradeScreenshot,
    alt: 'KOLski trade page for the demo account, showing available cash, holdings, pending funding requests, and the buy and sell tickets.',
  },
];
export const previewScreenSize = { width: 1440, height: 900 };

export const featureCards = [
  {
    title: 'Trade with live prices',
    description: 'Search for a stock, see its current quote, and buy or sell against your virtual cash.',
    icon: LineChart,
  },
  {
    title: 'Track your portfolio',
    description: 'Holdings, average cost, realised and unrealised profit, and allocation, updated after every trade.',
    icon: Wallet,
  },
  {
    title: 'Measure performance',
    description: 'Daily snapshots show how your returns change over time and how they compare with the S&P 500 (SPY).',
    icon: TrendingUp,
  },
  {
    title: 'Set price alerts',
    description: 'Choose a price above or below the market. KOLski checks prices every 15 minutes during US trading hours and emails you when one crosses your target.',
    icon: Bell,
  },
  {
    title: 'Fund your account',
    description: 'Request deposits and withdrawals of virtual cash. An admin reviews and approves each one, as a brokerage would.',
    icon: Landmark,
  },
  {
    title: 'Stay in control',
    description: 'Email verification, password reset by one-time code, and a list of active sessions you can sign out remotely.',
    icon: ShieldCheck,
  },
];

export const howItWorksSteps = [
  {
    title: 'Open the demo or create an account',
    text: 'The demo needs no sign-up. A new account starts with an empty portfolio.',
  },
  {
    title: 'Add virtual cash',
    text: 'Request a deposit. Once it is approved, the money is ready to trade.',
  },
  {
    title: 'Trade and track',
    text: 'Buy and sell, set alerts, and watch your performance build up over time.',
  },
];

export const projectLinks = [
  { label: 'Frontend code', href: links.frontendCode },
  { label: 'Backend code', href: links.backendCode },
  { label: 'API specification (OpenAPI)', href: links.apiSpec },
  { label: 'Connect on LinkedIn', href: links.linkedIn },
];

export const faqItems = [
  {
    question: 'Is this real money?',
    answer:
      'No. Every balance in KOLski is virtual. Deposits and withdrawals are simulated requests that an admin reviews; nothing is ever charged or paid out.',
  },
  {
    question: 'Where do the prices come from?',
    answer:
      "From Alpha Vantage's free market-data service. The free tier limits how many requests can be made each day, so quotes can be delayed and a lookup may occasionally be unavailable.",
  },
  {
    question: 'What is the demo account?',
    answer:
      'A shared sample portfolio anyone can use without signing up. Trades in it really run through the app, other visitors can see them, and the data resets every day.',
  },
  {
    question: 'Is my data safe?',
    answer:
      "Passwords are hashed, sessions can be revoked, and email addresses must be verified. As this is a portfolio project, please don't reuse an important password.",
  },
];

// Footer columns. An item is one of: { demo: true } (starts the demo login),
// { to } (in-app route) or { href } (external, opens in a new tab).
export const footerColumns = [
  {
    title: 'Product',
    links: [
      { label: 'Live demo', demo: true },
      { label: 'Create account', to: '/register' },
      { label: 'Log in', to: '/login' },
    ],
  },
  {
    title: 'Project',
    links: [
      { label: 'Frontend code', href: links.frontendCode },
      { label: 'Backend code', href: links.backendCode },
      { label: 'API specification', href: links.apiSpec },
    ],
  },
  {
    title: 'Developer',
    links: [
      { label: 'GitHub profile', href: links.githubProfile },
      { label: 'LinkedIn', href: links.linkedIn },
    ],
  },
];
