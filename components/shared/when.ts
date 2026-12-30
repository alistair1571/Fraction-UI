const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
/** How many midnights ago. */
export const daysAgo = (iso: string, now: Date) => Math.round((day(now) - day(new Date(iso))) / 86400000);
/** 16:40 */
export const clock = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
/** Today, Yesterday, Monday, or the date. */
export function dayName(iso: string, now: Date): string {
  const at = new Date(iso);
  const back = daysAgo(iso, now);
  if (back <= 0) return 'Today';
  if (back === 1) return 'Yesterday';
  if (back < 7) return at.toLocaleDateString('en-GB', { weekday: 'long' });
  return at.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', ...(at.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) });
}
/** today, yesterday, 3 days ago, 3 weeks ago, or the date. */
export function sinceDay(iso: string, now = new Date()): string {
  const back = daysAgo(iso, now);
  if (back <= 0) return 'today';
  if (back === 1) return 'yesterday';
  if (back < 14) return `${back} days ago`;
  if (back < 60) return `${Math.floor(back / 7)} weeks ago`;
  return dayName(iso, now);
}
/** 1 April, with the year when it is not this one. A day with no time is the same day everywhere. */
export const dateOf = (iso: string, now = new Date()) => { const at = new Date(iso.length === 10 ? `${iso}T00:00` : iso); return at.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', ...(at.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) }); };
