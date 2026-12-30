import { barPath, scaleFor, sum, wideAs, type ChartProps, type Scale, type Target } from '../shared/chart-base';

export interface BarChartProps extends ChartProps {
  at: string[];
  bars: { name: string; values: number[] }[];
  rows?: boolean;
  stacked?: boolean;
  mark?: number;
  target?: Target;
  onPress?: (place: number) => void;
  onStacked?: (stacked: boolean) => void;
  amounts?: 'few' | 'all';
}
/** Together or side by side is a choice only when both can be read. */
export const switches = ({ bars, onStacked }: Pick<BarChartProps, 'bars' | 'onStacked'>) => !!onStacked && (bars.length === 2 || bars.length === 3);
export const ways = [{ value: 'side', label: 'Side by side' }, { value: 'together', label: 'Together' }];
export const high = 210;
export const totalAt = (bars: BarChartProps['bars'], i: number) => sum(bars.map((b) => b.values[i] ?? 0));
/** Always from zero. */
export function rangeOf({ at, bars, stacked, target }: Pick<BarChartProps, 'at' | 'bars' | 'stacked' | 'target'>): Scale {
  const amounts = stacked ? at.flatMap((_, i) => { const v = bars.map((b) => b.values[i] ?? 0); return [sum(v.filter((x) => x > 0)), sum(v.filter((x) => x < 0))]; }) : bars.flatMap((b) => b.values);
  return scaleFor(target ? [...amounts, target.value] : amounts, true);
}
export const nameOf = (i: number, { at, bars, stacked }: Pick<BarChartProps, 'at' | 'bars' | 'stacked'>, show: (n: number) => string) =>
  `${at[i]}: ${bars.map((b) => `${bars.length > 1 ? `${b.name} ` : ''}${show(b.values[i] ?? 0)}`).join(', ')}${stacked && bars.length > 1 ? `, ${show(totalAt(bars, i))} in all` : ''}`;
/** Side by side in many groups does not fit on a phone, so it lies down. */
export const liesDown = ({ at, bars, rows, stacked }: Pick<BarChartProps, 'at' | 'bars' | 'rows' | 'stacked'>, wide: number) => !!rows || (wide > 0 && wide < 430 && bars.length > 1 && !stacked && at.length > 6);

const month = /^(January|February|March|April|June|July|August|September|October|November|December)$/;
const allNought = (bars: BarChartProps['bars']) => bars.every((b) => b.values.every((v) => !v));
/** Nothing but noughts is nothing too, as long as there are words that say so. */
export const noneOf = ({ at, bars, empty }: Pick<BarChartProps, 'at' | 'bars' | 'empty'>) => !at.length || !bars.some((b) => b.values.length) || (empty !== undefined && allNought(bars));
const between = (a: number, b: number, part: number) => a + (b - a) * part;
type Rect = { l: number; r: number; t: number; b: number };
const touch = (a: Rect, b: Rect) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
/**
 * The columns, in the pixels of one size. values are the amounts at this moment, set by set, as they may be moving.
 * together goes from 0, side by side, to 1, on top of each other. They slide across first and then up, so each can be followed.
 */
export function columnsOf(p: { wide: number; type: number; at: string[]; sets: number; values: number[]; low: number; high: number; scale: Scale; show: (n: number) => string; together: number; mark: number | undefined; all?: boolean }) {
  const { wide, type, at, sets, together, all = false } = p;
  const across = Math.min(1, together * 2), upward = Math.max(0, together * 2 - 1), settled = together === 0 || together === 1, stacked = together > 0.5;
  const n = at.length, size = 12 * type;
  const left = Math.min(wide * 0.3, Math.max(...p.scale.ticks.map((v) => wideAs(p.show(v), size))) + 10);
  const top = 8 + size, bottom = 12 + size, floor = high - bottom;
  const y = (v: number) => top + (1 - (v - p.low) / (p.high - p.low || 1)) * (floor - top);
  const slot = (wide - left) / n;
  const one = Math.max(3, Math.min(24, (slot * 0.7 - (sets - 1) * 2) / sets));
  // An amount inside a part needs a wider bar.
  const whole = Math.max(3, Math.min(all && sets > 1 ? 44 : 24, slot * 0.7));
  const thick = between(one, whole, across);
  const tight = at.some((w) => wideAs(w, size) + 6 > slot);
  const words = at.map((w) => (tight && month.test(w) ? w.slice(0, 3) : w));
  const hop = Math.max(1, Math.ceil((Math.max(...words.map((w) => wideAs(w, size))) + 6) / slot));
  const groups = at.map((name, i) => {
    const middle = left + slot * (i + 0.5);
    let up = 0, down = 0;
    const bars = Array.from({ length: sets }, (_, j) => {
      const v = p.values[j * n + i] ?? 0;
      const x = between(middle - (sets * one + (sets - 1) * 2) / 2 + j * (one + 2), middle - whole / 2, across);
      const from = v < 0 ? down : up;
      if (v < 0) down += v; else up += v;
      // Only the end of the whole bar is round, and the parts have a gap between them.
      const end = !Array.from({ length: sets - j - 1 }, (_, k) => p.values[(j + 1 + k) * n + i] ?? 0).some((x) => (v < 0 ? x < 0 : x > 0));
      const base = between(y(0), y(from) - (from ? (v < 0 ? -2 : 2) : 0), upward), tip = between(y(v), y(from + v), upward);
      const there = together === 0 || (v && Math.abs(y(from) - y(from + v)) > 2);
      return { d: there ? barPath(x, thick, base, tip, end ? 4 : 4 * (1 - upward)) : '', hue: j + 1, v, middle: x + thick / 2, base, tip };
    });
    const total = stacked ? up + down : p.values[i] ?? 0;
    return { name, middle, bars, word: (n - 1 - i) % hop === 0 ? words[i]! : '', total, tip: y(stacked ? up : Math.max(0, total)), foot: y(Math.min(0, total)) };
  });
  // The highest and the latest carry their amount, or the one that is picked out. Two that would touch: the highest stays.
  const wideOf = (i: number) => wideAs(p.show(groups[i]!.total), size);
  const best = groups.reduce((a, g, i) => (g.total > groups[a]!.total ? i : a), 0);
  const said = sets > 1 && !stacked ? [] : p.mark !== undefined ? [p.mark] : best === n - 1 || Math.abs(n - 1 - best) * slot < (wideOf(best) + wideOf(n - 1)) / 2 + 4 ? [best] : [best, n - 1];
  /** Where an amount is written: over its bar, but never past the edge. */
  const saidAt = (i: number) => Math.min(groups[i]!.middle, p.wide - wideOf(i) / 2);
  // Every amount that has room, the largest first. One that would touch another, or a bar, is left out.
  const every: { key: string; x: number; y: number; words: string; hue?: number }[] = [];
  if (all && settled) {
    const taken: Rect[] = stacked ? [] : groups.flatMap((g) => g.bars.map((b) => ({ l: b.middle - thick / 2, r: b.middle + thick / 2, t: Math.min(b.base, b.tip), b: Math.max(b.base, b.tip) })));
    const over = groups.flatMap((g, i) => (stacked && sets > 1 ? [{ key: `${i}`, v: g.total, x: g.middle, at: g.total < 0 ? g.foot : g.tip }] : g.bars.map((b, j) => ({ key: `${i}-${j}`, v: b.v, x: b.middle, at: b.tip }))));
    for (const o of over.sort((a, b) => Math.abs(b.v) - Math.abs(a.v))) {
      const text = p.show(o.v), half = wideAs(text, size) / 2, foot = o.v < 0 ? o.at + size + 2 : o.at - 6;
      const box = { l: o.x - half - 1, r: o.x + half + 1, t: foot - size + 2, b: foot + 2 };
      if (box.r > wide + 2 || taken.some((t) => touch(t, box))) continue;
      taken.push(box);
      every.push({ key: o.key, x: o.x, y: foot, words: text });
    }
    if (stacked && sets > 1) groups.forEach((g, i) => g.bars.forEach((b, j) => {
      const text = p.show(b.v);
      if (b.d && Math.abs(b.base - b.tip) >= size + 6 && wideAs(text, size) + 4 <= thick) every.push({ key: `${i}-${j}`, x: b.middle, y: (b.base + b.tip) / 2 + size * 0.36, words: text, hue: b.hue });
    }));
  }
  return { left, y, slot, groups, saidAt, every, said: all ? [] : said.filter((i) => groups[i]) };
}
