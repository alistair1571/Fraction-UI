// Days are text, YYYY-MM-DD, and all arithmetic is in UTC. A day has no time zone, so it can never slip to the one before.
const two = (n: number) => String(n).padStart(2, '0');
const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
const toIso = (d: Date) => `${String(d.getUTCFullYear()).padStart(4, '0')}-${two(d.getUTCMonth() + 1)}-${two(d.getUTCDate())}`;

/** The date where the person is, not in UTC. */
export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}
/** A day that exists, or null: 31 February does not. */
export function makeDay(year: number, month: number, day: number): string | null {
  if (year < 1000 || year > 9999 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const iso = `${year}-${two(month)}-${two(day)}`;
  return toIso(toDate(iso)) === iso ? iso : null;
}
export function addDays(iso: string, n: number): string {
  const d = toDate(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return toIso(d);
}
/** The same day in another month, or that month's last day when it is shorter. */
export function addMonths(iso: string, n: number): string {
  const [y, m, day] = iso.split('-').map(Number) as [number, number, number];
  const first = new Date(Date.UTC(y, m - 1 + n, 1));
  const last = new Date(Date.UTC(y, m + n, 0)).getUTCDate();
  first.setUTCDate(Math.min(day, last));
  return toIso(first);
}
/** 0 is Sunday. */
export const weekday = (iso: string) => toDate(iso).getUTCDay();

const text = (iso: string, locale: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(toDate(iso));
export const short = (iso: string, locale: string) => text(iso, locale, { day: 'numeric', month: 'long', year: 'numeric' });
/** For narrow places: 4 Mar 2026. */
export const brief = (iso: string, locale: string) => text(iso, locale, { day: 'numeric', month: 'short', year: 'numeric' });
export const full = (iso: string, locale: string) => text(iso, locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(/,/g, '');
export const monthName = (iso: string, locale: string) => text(iso, locale, { month: 'long', year: 'numeric' });

/** The first day of the week by region, because not every browser or phone can say. 0 is Sunday. */
export function firstDay(locale: string): number {
  const region = /-([A-Z]{2})\b/.exec(locale)?.[1] ?? '';
  if (['US', 'CA', 'MX', 'BR', 'JP', 'KR', 'TW', 'HK', 'IL', 'IN', 'ZA', 'PH', 'CO', 'PE', 'SA'].includes(region)) return 0;
  return ['AE', 'EG', 'QA', 'KW', 'JO', 'DZ'].includes(region) ? 6 : 1;
}
export function weekdays(locale: string): { short: string; long: string }[] {
  // 4 January 2026 is a Sunday.
  return Array.from({ length: 7 }, (_, i) => addDays('2026-01-04', firstDay(locale) + i)).map((d) => ({ short: text(d, locale, { weekday: 'narrow' }), long: text(d, locale, { weekday: 'long' }) }));
}
/** The month a day is in, as weeks. Days of other months are left empty. */
export function weeksOf(iso: string, locale: string): (string | null)[][] {
  const month = iso.slice(0, 7);
  const first = `${month}-01`;
  let day = addDays(first, -((weekday(first) - firstDay(locale) + 7) % 7));
  const weeks: (string | null)[][] = [];
  while (day.slice(0, 7) <= month) {
    weeks.push(Array.from({ length: 7 }, (_, i) => { const d = addDays(day, i); return d.startsWith(month) ? d : null; }));
    day = addDays(day, 7);
  }
  return weeks;
}

const letters = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** The month a word stands for: its full name, or at least three letters that fit only one month. */
function monthOf(word: string, locale: string): number {
  const want = letters(word);
  // Too short to be a month, such as the de in 9 de enero.
  if (want.length < 3) return 0;
  const fits = new Set<number>();
  for (let m = 1; m <= 12; m++) for (const style of ['long', 'short'] as const) for (const options of [{ month: style }, { month: style, day: 'numeric' }] as const) {
    const names = letters(text(`2026-${two(m)}-01`, locale, options)).split(/[\s\d.,]+/).filter(Boolean);
    if (names.includes(want)) return m;
    if (names.some((n) => n.startsWith(want))) fits.add(m);
  }
  return fits.size === 1 ? [...fits][0]! : 0;
}
/** Whether 4/3 is 4 March (day first) or April 3 (month first). */
const dayFirst = (locale: string) => { const s = text('2003-01-02', locale, { day: 'numeric', month: 'numeric' }); return s.indexOf('2') < s.indexOf('1'); };

/** Reads a date the way people write them: 4 3 26, 4/3/2026, 4 March, March 4 2026, 2026-03-04. */
export function parse(input: string, locale: string, min?: string, max?: string): string | null {
  const s = input.trim();
  const iso = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(s);
  if (iso) return makeDay(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  const parts = s.replace(/(\d)(st|nd|rd|th)\b/gi, '$1').split(/[\s/.,\-]+/).filter(Boolean);
  const numbers = parts.filter((p) => /^\d+$/.test(p));
  let words = parts.filter((p) => !/^\d+$/.test(p));
  if (words.length > 1) words = words.filter((w) => monthOf(w, locale));
  if (words.length > 1 || numbers.some((n) => n.length === 3 || n.length > 4)) return null;

  let day: number, month: number, year: string | undefined;
  if (words.length) {
    if (numbers.length < 1 || numbers.length > 2) return null;
    month = monthOf(words[0]!, locale);
    day = Number(numbers[0]);
    year = numbers[1];
  } else {
    if (numbers.length < 2 || numbers.length > 3) return null;
    const [a, b] = [Number(numbers[0]), Number(numbers[1])];
    [day, month] = dayFirst(locale) ? [a, b] : [b, a];
    year = numbers[2];
  }
  if (year?.length === 1) return null;
  const now = Number(today().slice(0, 4));
  if (year) {
    let y = Number(year);
    // Two figures mean the nearest sensible century: 26 is 2026, 88 is 1988.
    if (year.length === 2) { y += Math.floor(now / 100) * 100; if (y > now + 20 || (max && y > Number(max.slice(0, 4)))) y -= 100; }
    return makeDay(y, month, day);
  }
  // With no year, the one that is allowed, starting from this year.
  const guess = makeDay(now, month, day);
  if (guess && min && guess < min) return makeDay(now + 1, month, day);
  if (guess && max && guess > max) return makeDay(now - 1, month, day);
  return guess;
}
export const allowed = (iso: string, min?: string, max?: string, unavailable?: (day: string) => boolean) => !(min && iso < min) && !(max && iso > max) && !unavailable?.(iso);
