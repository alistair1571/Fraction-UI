import { clamp, pathOf } from '../shared/chart-base';

export interface SparklineProps {
  summary: string;
  values: number[];
  at?: string[];
  show?: (value: number) => string;
  bars?: boolean;
  scale?: [number, number];
}
/** The size it is drawn at. It is then stretched to the height of the text beside it. */
export const box = { wide: 80, high: 20 };
const edge = 4;
/** Fewer figures than this are not a trend. */
export const least = 3;
export function sparkOf(values: number[], bars: boolean, scale?: [number, number]) {
  const low = scale?.[0] ?? (bars ? Math.min(0, ...values) : Math.min(...values)), high = scale?.[1] ?? Math.max(...values);
  const last = values.length - 1;
  const part = (v: number) => (high > low ? clamp((v - low) / (high - low), 0, 1) : 0.5);
  const spots = values.map((v, i) => ({ x: edge + (i / Math.max(1, last)) * (box.wide - 2 * edge), y: edge + (1 - part(v)) * (box.high - 2 * edge) }));
  const thick = (box.wide - last * 2) / values.length;
  // A zero still has a hair of height, so it can be told from a gap.
  const blocks = bars ? values.map((v, i) => { const h = Math.max(1, part(v) * box.high); return { x: i * (thick + 2), y: box.high - h, wide: Math.max(1, thick), high: h }; }) : [];
  return { spots, blocks, line: pathOf(spots) };
}
