import { addMonths, makeDay, today } from './dates';

/** A year, a month from 1 to 12, and a day. */
export type Turned = [year: number, month: number, day: number];
export const split = (iso: string) => iso.split('-').map(Number) as Turned;
export const daysIn = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();
/** The day itself, or the last one of a month that is shorter. */
export const joined = ([y, m, d]: Turned) => makeDay(y, m, Math.min(d, daysIn(y, m)))!;
export const inside = (iso: string, min?: string, max?: string) => (min && iso < min ? min : max && iso > max ? max : iso);
/** Where an empty one opens: 30 years ago, or the nearest day to that there is. */
export const opensAt = (value: string | null, min?: string, max?: string) => value || inside(addMonths(today(), -360), min, max);
/** The years on the reel. */
export function yearsOf(value: string, min?: string, max?: string): number[] {
  const last = Math.max(split(max ?? addMonths(today(), 240))[0], split(value)[0]);
  const first = Math.min(min ? split(min)[0] : last - 120, split(value)[0]);
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}
export const monthsOf = (locale: string) => Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, i, 1))));
export type Reel = 'day' | 'month' | 'year';
/** Day first in most places, month first in some, and year first in a few. */
export function orderOf(locale: string): Reel[] {
  const parts = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).formatToParts(new Date(Date.UTC(2026, 2, 4)));
  return parts.map((p) => p.type).filter((x): x is Reel => x === 'day' || x === 'month' || x === 'year');
}
/** How a line looks from how many lines it is away from the band. */
export const paled = (away: number) => { const n = Math.min(3, Math.abs(away)); return { opacity: 1 - n * 0.28, scale: 1 - n * 0.07 }; };
