/** How far a line stretches after a hand that went past its end: less and less, up to 16. */
export const stretch = (over: number) => 16 * (1 - Math.exp(-Math.abs(over) / 60)) * Math.sign(over);

/**
 * Where a place on the line is seen through the lens. All are from 0 to 1: x is the place, f the middle of the lens and open how far it has opened.
 * The middle and the ends stay where they are. What is near the middle spreads out to four times its width, and what is further off makes room.
 */
export function bend(x: number, f: number, open: number): number {
  const far = x > f ? Math.min(0.3, 1 - f) : Math.min(0.3, f);
  const away = Math.abs(x - f);
  if (!open || !far || away >= far) return x;
  const d = 3 * open, q = away / far;
  return f + (Math.sign(x - f) * far * (d + 1) * q) / (d * q + 1);
}
/** How much an amount under the line has grown, from 0 to 1. */
export const nearness = (x: number, f: number, open: number) => open * Math.exp(-(((x - f) / 0.07) ** 2));

/** A ruler that is drawn past its first or last mark gives by three marks at most. */
export const gives = (x: number, last: number) => (x < 0 ? -3 * (1 - Math.exp(x / 12)) : x > last ? last + 3 * (1 - Math.exp((last - x) / 12)) : x);
/** Where a ruler stops, and how long it takes, from the speed it was let go at in marks a millisecond. */
export function runOn(at: number, speed: number, last: number): { to: number; ms: number } {
  const by = speed * 260;
  const to = Math.min(last, Math.max(0, Math.round(at + by)));
  return { to, ms: at < 0 || at > last ? 300 : Math.abs(by) < 1 ? 200 : 350 + Math.min(700, Math.abs(by) * 22) };
}
export interface Mark { n: number; size: 'tall' | 'half' | 'low'; words?: string; none?: boolean }
/** The marks of a ruler from one to another. Every tenth step from 0 has its amount, so they are round numbers wherever it starts. */
export function marksOf(from: number, to: number, min: number, max: number, step: number): Mark[] {
  const last = Math.round((max - min) / step);
  const out: Mark[] = [];
  for (let n = Math.max(0, from); n <= Math.min(last, to); n++) {
    const value = Number((min + n * step).toFixed(6));
    const steps = Math.round((value / step) * 1000) / 1000;
    const tall = steps % 10 === 0;
    out.push({ n, size: tall ? 'tall' : steps % 5 === 0 ? 'half' : 'low', ...(tall ? { words: String(value).replace('-', '−') } : {}), ...(value === 0 && min < 0 && max > 0 ? { none: true } : {}) });
  }
  return out;
}

/** A range picked up as one piece, or by an end. value and the answer may lie between steps. */
export function carry(value: [number, number], part: 0 | 1 | 2, to: number, min: number, max: number, step: number): [number, number] {
  const long = value[1] - value[0];
  if (part === 1) { const low = Math.min(max - long, Math.max(min, to)); return [low, low + long]; }
  return part === 0 ? [Math.min(value[1] - step, Math.max(min, to)), value[1]] : [value[0], Math.max(value[0] + step, Math.min(max, to))];
}
