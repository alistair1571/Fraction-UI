import { allowed, minutes, toTime } from './times';

/** Distances on the face, as shares of its width. */
export const outer = 0.411, inner = 0.266, knob = 0.0766;
export type Part = 'hour' | 'minute';
export const two = (n: number) => String(n).padStart(2, '0');
/** A place on the face, from the angle and how far out. 0 is at the top. Both are shares of the width. */
export const spot = (angle: number, far: number) => ({ x: 0.5 + far * Math.sin((angle * Math.PI) / 180), y: 0.5 - far * Math.cos((angle * Math.PI) / 180) });

/** Where the hand points for a time. 13 to 00 are on the inner ring, unless the day is in halves. */
export function handOf(time: string, part: Part, twelve: boolean): { angle: number; far: number } {
  const n = minutes(time), h = Math.floor(n / 60);
  return part === 'minute' ? { angle: (n % 60) * 6, far: outer } : { angle: (h % 12) * 30, far: !twelve && (h === 0 || h > 12) ? inner : outer };
}
/** The same angle, written so that going there from the last one is the short way round. */
export const shortWay = (from: number, to: number) => from + ((((to - from) % 360) + 540) % 360) - 180;

export interface Limits { min?: string | undefined; max?: string | undefined }
export const hourAllowed = (h: number, { min, max }: Limits) => !(min && `${two(h)}:59` < min) && !(max && `${two(h)}:00` > max);
/** A time inside the limits, or the limit it went past. */
export const held = (time: string, { min, max }: Limits) => (min && time < min ? min : max && time > max ? max : time);

/** The time for a finger on the face. x and y are shares of its width. every is where a minute lands. Nothing where there is no hour to choose. */
export function timeAt(x: number, y: number, time: string, part: Part, twelve: boolean, every: number, limits: Limits): string | undefined {
  const angle = ((Math.atan2(x - 0.5, 0.5 - y) * 180) / Math.PI + 360) % 360;
  const h = Math.floor(minutes(time) / 60), m = minutes(time) % 60;
  if (part === 'minute') return held(toTime(h * 60 + ((Math.round(angle / 6 / every) * every) % 60)), limits);
  const n = Math.round(angle / 30) % 12;
  const pick = (hour: number) => (hourAllowed(hour, limits) ? held(toTime(hour * 60 + m), limits) : undefined);
  if (twelve) return pick(n + (h >= 12 ? 12 : 0));
  const inside = Math.hypot(x - 0.5, y - 0.5) < (outer + inner) / 2;
  const near = inside ? (n ? n + 12 : 0) : n || 12, other = inside ? n || 12 : n ? n + 12 : 0;
  // Where one ring has nothing to choose, the other answers for it.
  return pick(near) ?? pick(other);
}
/** An hour or some minutes on from a time, round the clock, over the hours there are not. */
export function turned(time: string, part: Part, by: number, limits: Limits): string {
  const h = Math.floor(minutes(time) / 60), m = minutes(time) % 60;
  if (part === 'minute') { const next = toTime(h * 60 + ((m + by + 600) % 60)); return allowed(next, limits.min, limits.max) ? next : held(next, limits); }
  for (let i = 1; i <= 24; i++) { const hour = (h + Math.sign(by) * i + 48) % 24; if (hourAllowed(hour, limits)) return held(toTime(hour * 60 + m), limits); }
  return time;
}
/** The other half of the day, when there is an hour to choose in it. */
export function halfOf(time: string, half: 'am' | 'pm', limits: Limits): string | undefined {
  const n = minutes(time), h = (Math.floor(n / 60) % 12) + (half === 'pm' ? 12 : 0);
  if (hourAllowed(h, limits)) return held(toTime(h * 60 + (n % 60)), limits);
  const other = Array.from({ length: 12 }, (_, i) => i + (half === 'pm' ? 12 : 0)).find((x) => hourAllowed(x, limits));
  return other === undefined ? undefined : held(toTime(other * 60 + (n % 60)), limits);
}
/** Where an empty one opens: now, to the nearest five minutes. It is only shown, not chosen. */
export function openAt(value: string | null, limits: Limits): string {
  if (value) return value;
  const d = new Date();
  return held(toTime((Math.round((d.getHours() * 60 + d.getMinutes()) / 5) * 5) % 1440), limits);
}
export const hoursOn = (twelve: boolean, half: 'am' | 'pm') => Array.from({ length: twelve ? 12 : 24 }, (_, n) => {
  if (twelve) return { hour: n + (half === 'pm' ? 12 : 0), words: String(n || 12), ...spot(n * 30, outer), small: false };
  const small = n === 0 || n > 12;
  return { hour: n, words: two(n), ...spot((n % 12) * 30, small ? inner : outer), small };
});
export const minutesOn = Array.from({ length: 12 }, (_, n) => ({ minute: n * 5, words: two(n * 5), ...spot(n * 30, outer) }));
