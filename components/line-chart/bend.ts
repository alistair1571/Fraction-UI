import { useRef, useState } from 'react';
import type { LineChartProps } from './line-chart.props';

type Values = (number | null)[];
/** Enough places along the line that no bend is lost. */
const places = 90;
/** The same shape in a fixed number of places. A line with a gap has none. */
export function sample(values: Values): number[] | undefined {
  if (values.length < 2 || values.some((v) => v === null || v === undefined)) return undefined;
  return Array.from({ length: places }, (_, i) => {
    const at = (i / (places - 1)) * (values.length - 1), k = Math.min(values.length - 2, Math.floor(at));
    return values[k]! + (values[k + 1]! - values[k]!) * (at - k);
  });
}
/** Seven days become thirty: a different number of figures, and still one line that bends. Nothing once it is there. */
export function useBend(count: number, sets: Values[], useTo: (to: number[]) => number[]): number[][] | undefined {
  const it = useRef({ count, turn: 0, start: 0, from: [] as (number[] | undefined)[], shown: [] as (number[] | undefined)[] }).current;
  const changed = count !== it.count;
  if (changed) { it.count = count; it.from = it.shown; it.turn += 1; }
  const [now = it.turn] = useTo([it.turn]);
  if (changed) it.start = now;
  const part = now === it.turn ? 1 : (now - it.start) / (it.turn - it.start);
  const to = sets.map(sample);
  it.shown = part === 1 ? to : to.map((t, i) => { const f = it.from[i]; return t && f ? t.map((v, k) => f[k]! + (v - f[k]!) * part) : t; });
  return part < 1 && it.shown.every((s) => s) ? (it.shown as number[][]) : undefined;
}
/** The span that was pressed shows at once. Until its figures are here the old line stays, muted. */
export function useSpan({ span, onSpan }: Pick<LineChartProps, 'span' | 'onSpan'>) {
  const [going, setGoing] = useState<string>();
  const choose = (id: string) => {
    const wait = onSpan?.(id);
    if (!wait) return;
    setGoing(id);
    void wait.catch(() => {}).finally(() => setGoing((x) => (x === id ? undefined : x)));
  };
  return { value: going ?? span ?? '', muted: going !== undefined, choose };
}
/** A span that goes back further than the figures says since when. */
export function sinceOf({ at, lines, spans }: Pick<LineChartProps, 'at' | 'lines' | 'spans'>): string | undefined {
  if (!spans) return undefined;
  const first = at.findIndex((_, i) => lines.some((l) => l.values[i] !== null && l.values[i] !== undefined));
  return first > 0 ? `Since ${at[first]}` : undefined;
}
