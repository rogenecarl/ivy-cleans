// "Dec 2, 2026" over "1:42 AM" for the console tables, in the business's own time zone (same as the notification
// emails), rendered on the server so the server's clock zone never shows.
const TIME_ZONE = 'America/Chicago'

export function dateAndTime(at: Date): { date: string; time: string } {
  return {
    date: at.toLocaleDateString('en-US', { timeZone: TIME_ZONE, month: 'short', day: 'numeric', year: 'numeric' }),
    time: at.toLocaleTimeString('en-US', { timeZone: TIME_ZONE, hour: 'numeric', minute: '2-digit' }),
  }
}
