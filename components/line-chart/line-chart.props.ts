import type { ReactNode } from 'react';
import { apart, notKnown, pathOf, scaleFor, shorten, wideAs, type ChartProps, type Scale, type Target } from '../shared/chart-base';

export interface LineChartProps extends ChartProps {
  at: string[];
  lines: { name: string; values: (number | null)[] }[];
  filled?: boolean;
  target?: Target;
  estimateFrom?: number;
  picked?: [number, number];
  onPick?: (picked: [number, number]) => void;
  stops?: { at: number; title: string; text?: string; picture?: ReactNode }[];
  spans?: { id: string; label: string }[];
  span?: string;
  onSpan?: (id: string) => void | Promise<void>;
}
export type Stops = NonNullable<LineChartProps['stops']>;
type Lines = LineChartProps['lines'];
export const high = 220;
export const brushHigh = 44;

/** The scale that fits what can be seen. Lines put away do not count. */
export function rangeOf({ lines, filled, target }: Pick<LineChartProps, 'lines' | 'filled' | 'target'>, from: number, to: number): Scale {
  const seen = lines.flatMap((l) => l.values.slice(from, to + 1)).filter((v) => v !== null);
  return scaleFor(target ? [...seen, target.value] : seen, !!filled);
}
/** The room around the lines: amounts on the left, names on the right when there is space. */
export function roomFor(wide: number, type: number, scale: Scale, show: (n: number) => string, lines: Lines) {
  const left = Math.min(wide * 0.3, Math.max(...scale.ticks.map((n) => wideAs(show(n), 12 * type))) + 10);
  const named = lines.length > 1 && wide > 430;
  return { left, right: named ? Math.min(120, Math.max(...lines.map((l) => wideAs(l.name, 12 * type))) + 14) : 8, top: 10, bottom: 12 + 12 * type, named };
}
/** Everything there is to draw, in the pixels of one size. low and high are the scale at this moment, as it may be moving. */
export function drawingOf(p: { wide: number; type: number; from: number; to: number; at: string[]; lines: Lines; shown: (number | null)[][]; low: number; high: number; room: ReturnType<typeof roomFor>; estimateFrom: number | undefined }) {
  const { wide, type, from, to, room } = p;
  const across = wide - room.left - room.right, down = high - room.top - room.bottom;
  const x = (i: number) => room.left + (to > from ? (i - from) / (to - from) : 0.5) * across;
  const y = (v: number) => room.top + (1 - (v - p.low) / (p.high - p.low || 1)) * down;
  // As many moments as fit without touching, counted back from the latest.
  const words = p.at.slice(from, to + 1);
  const brief = words.some((w) => w.length > 6) ? shorten(words) : words;
  const each = Math.max(...brief.map((w) => wideAs(w, 12 * type))) * (room.named ? 1 : 1.5) + 14;
  const hop = Math.max(1, Math.ceil((to - from) / Math.max(1, Math.floor(across / each))));
  const moments = brief.map((word, k) => ({ word, i: from + k })).filter((m) => (to - m.i) % hop === 0).map((m) => ({ ...m, x: x(m.i) })).filter((m) => m.x - wideAs(m.word, 12 * type) / 2 > -2);
  // One more at each side, so a picked part does not start and end with a gap.
  const a = Math.max(0, from - 1), z = Math.min(p.at.length - 1, to + 1), est = p.estimateFrom ?? p.at.length;
  const points = (values: (number | null)[], s: number, e: number) => values.slice(s, e + 1).map((v, k) => (v === null ? null : { x: x(s + k), y: y(v) }));
  const paths = p.shown.map((values) => ({ known: pathOf(points(values, a, Math.min(z, est))), guess: est <= z ? pathOf(points(values, Math.max(a, est), z)) : '' }));
  const ends = p.shown.map((values) => { for (let i = to; i >= from; i--) if (values[i] !== null && values[i] !== undefined) return y(values[i]!); return y(p.low); });
  return { x, y, moments, paths, names: apart(ends, 14 * type, room.top + 4, high - room.bottom), base: y(Math.max(p.low, Math.min(p.high, 0))), left: x(a), right: x(z), floor: high - room.bottom, across, down };
}
/** One line on its way to another shape, as places spread evenly across. */
export const bentOf = (values: number[], d: ReturnType<typeof drawingOf>, left: number) => pathOf(values.map((v, i) => ({ x: left + (i / (values.length - 1)) * d.across, y: d.y(v) })));
/** Under a faint fill the line comes back along the bottom. Only for a line with no gaps. */
export const fillOf = (values: (number | null)[], d: ReturnType<typeof drawingOf>, from: number, to: number) => {
  const a = Math.max(0, from - 1), z = Math.min(values.length - 1, to + 1);
  const part = values.slice(a, z + 1);
  return part.includes(null) ? '' : `${pathOf(part.map((v, k) => ({ x: d.x(a + k), y: d.y(v!) })))}L${d.x(z).toFixed(1)} ${d.base.toFixed(1)}L${d.x(a).toFixed(1)} ${d.base.toFixed(1)}Z`;
};
/** What is read out for one moment: July: Derby £3,050, Matlock £2,880. */
export function nameOf(i: number, { at, lines, estimateFrom }: Pick<LineChartProps, 'at' | 'lines' | 'estimateFrom'>, show: (n: number) => string): string {
  const amounts = lines.map((l) => `${lines.length > 1 ? `${l.name} ` : ''}${l.values[i] === null || l.values[i] === undefined ? notKnown.toLowerCase() : show(l.values[i]!)}`).join(', ');
  return `${at[i]}${guessed(i, estimateFrom) ? ', estimate' : ''}: ${amounts}`;
}
export const guessed = (i: number, from: number | undefined) => from !== undefined && i > from;
/** The frame after a pull on it. It never gets narrower than a few moments, and stops at both ends. */
export function dragged([a, z]: [number, number], which: 'from' | 'to' | 'both', by: number, last: number): [number, number] {
  const least = Math.min(6, last);
  if (which === 'from') return [Math.max(0, Math.min(z - least, a + by)), z];
  if (which === 'to') return [a, Math.min(last, Math.max(a + least, z + by))];
  const d = Math.max(-a, Math.min(last - z, by));
  return [a + d, z + d];
}
/** The whole line, small, in a box that is stretched to fit. */
export function smallPath(values: (number | null)[]): string {
  const known = values.filter((v) => v !== null);
  const top = Math.max(...known), low = Math.min(...known), last = values.length - 1;
  return pathOf(values.map((v, i) => (v === null ? null : { x: (i / last) * 1000, y: 4 + (1 - (v - low) / (top - low || 1)) * (brushHigh - 8) })));
}
