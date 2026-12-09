// How often price alerts are really checked. Keep in step with the server
// (services/alert.schedule.js and README "Price alerts on Vercel"):
//  * cron-job.org calls the check every 15 minutes during US trading hours, with GitHub
//    Actions and Vercel Cron as backups;
//  * with FINNHUB_API_KEY set (production) the check runs in "every_run" mode: each run
//    quotes every active symbol (up to 50) from Finnhub, so every symbol is checked about
//    every 15 minutes, 09:30-16:45 New York time, Monday to Friday.
// Without a Finnhub key the server falls back to the paced Alpha Vantage mode (a symbol every
// 45 to 90 minutes); if production ever runs that way, change this back to
// "several times each trading day".
export const ALERT_SCHEDULE_TEXT =
  'Prices are checked every 15 minutes during US trading hours.';
