// A time is text, HH:MM in 24 hours. It has no date and no time zone.
const two = (n: number) => String(n).padStart(2, '0');
export const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
export const toTime = (n: number) => `${two(Math.floor(n / 60))}:${two(n % 60)}`;

/** Whether people in this place read 9:30 pm or 21:30. */
export function halves(locale: string): boolean {
  try { return new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hour12 ?? false; } catch { return false; }
}
export function show(time: string, locale: string): string {
  if (!halves(locale)) return time;
  const [h, m] = [Number(time.slice(0, 2)), time.slice(3, 5)];
  return `${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'}`;
}

/** Reads a time the way people write them: 9, 930, 9.30, 9:30pm, 21:30, noon. */
export function parse(input: string): string | null {
  const s = input.trim().toLowerCase().replace(/\./g, ':').replace(/([ap])\s*:?\s*m?:?$/, ' $1');
  if (s === 'noon' || s === 'midday') return '12:00';
  if (s === 'midnight') return '00:00';
  const m = /^(\d{1,2}):?(\d{2})?\s*([ap])?$/.exec(s) ?? /^(\d{1,2})[:h ]\s?(\d{2})\s*([ap])?$/.exec(s);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (m[3]) { if (h < 1 || h > 12) return null; h = (h % 12) + (m[3] === 'p' ? 12 : 0); }
  return h < 24 && min < 60 ? toTime(h * 60 + min) : null;
}
export const allowed = (time: string, min?: string, max?: string) => !(min && time < min) && !(max && time > max);

/** 1 hour, 1 hour 30, 45 minutes. */
export function length(from: string, to: string): string {
  const n = minutes(to) - minutes(from);
  if (n <= 0) return '';
  const [h, m] = [Math.floor(n / 60), n % 60];
  if (!h) return `${m} ${m === 1 ? 'minute' : 'minutes'}`;
  return `${h} ${h === 1 ? 'hour' : 'hours'}${m ? ` ${m}` : ''}`;
}
export function listOf(every: number, min?: string, max?: string, from?: string): string[] {
  if (every <= 0) return [];
  const out: string[] = [];
  const start = from ? minutes(from) + every : 0;
  // From a start time the list counts on from it: 09:10 gives 09:40, not 09:30.
  for (let n = from ? start : 0; n < 24 * 60; n += every) { const time = toTime(n); if (allowed(time, min, max)) out.push(time); }
  return out;
}
/** The line to start on: the chosen time, or the nearest to now. */
export function startAt(list: string[], value: string | null, from?: string): number {
  if (!list.length) return -1;
  const d = new Date();
  const want = value ? minutes(value) : from ? minutes(list[0]!) : d.getHours() * 60 + d.getMinutes();
  return list.reduce((best, time, i) => (Math.abs(minutes(time) - want) < Math.abs(minutes(list[best]!) - want) ? i : best), 0);
}
