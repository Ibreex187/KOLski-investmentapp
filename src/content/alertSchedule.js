// How often price alerts are really checked. Keep in step with the server's schedulers:
//  * .github/workflows/check-alerts.yml: '0 14-20 * * 1-5' (hourly, 14:00-20:00 UTC, Mon-Fri)
//  * vercel.json: '0 12 * * *' (daily fallback, 12:00 UTC)
// GitHub can delay or skip scheduled runs, and each run checks only a few symbols, so this
// says "at most" and warns that an email can arrive late.
export const ALERT_SCHEDULE_TEXT =
  'Checked on a schedule, at most once an hour on weekdays during US trading hours, so an email can arrive hours after the price crosses.';
