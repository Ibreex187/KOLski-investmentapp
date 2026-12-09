// How often price alerts are really checked. Keep in step with the server
// (services/alert.schedule.js and README "Price alerts on Vercel"):
//  * cron-job.org calls the check every 15 minutes during US trading hours, with GitHub
//    Actions and Vercel Cron as backups;
//  * on the free market-data plan the check uses at most 10 quotes a day (15 of the 25
//    daily calls are kept for trading) and spreads them over the session, so a symbol is
//    checked every 45 to 90 minutes or so, not every 15 minutes.
// Hence "several times each trading day". If a paid data plan makes every run check every
// symbol, this can say "every 15 minutes".
export const ALERT_SCHEDULE_TEXT =
  'Prices are checked several times each trading day, so an email can arrive a while after the price crosses.';
