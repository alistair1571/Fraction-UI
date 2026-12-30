import { huesFor, share, sum, type ChartProps, type Hue, type Part } from '../shared/chart-base';

export interface DonutChartProps extends ChartProps {
  parts: Part[];
  total: string;
  onPress?: (name: string) => void;
}
export interface Slice { name: string; value: number; hue: Hue; from: number; to: number; share: string; /** Several small ones together, which cannot be opened. */ rest?: true }
/** Largest first, with everything after the fifth as one. A part keeps its colour when the order changes. */
export function slicesOf(parts: Part[]): Slice[] {
  const real = parts.filter((p) => p.value > 0);
  const big = new Set([...real].sort((a, b) => b.value - a.value).slice(0, 5));
  const kept = real.filter((p) => big.has(p));
  const hues = huesFor(kept);
  const total = sum(real.map((p) => p.value));
  const left = total - sum(kept.map((p) => p.value));
  const all = [...kept.map((p, i) => ({ name: p.name, value: p.value, hue: hues[i]! })).sort((a, b) => b.value - a.value), ...(real.length > 5 ? [{ name: 'Others', value: left, hue: 0 as Hue, rest: true as const }] : [])];
  let at = 0;
  return all.map((p) => { const from = at; at += p.value / total; return { ...p, from, to: at, share: share(p.value, total) }; });
}
export const box = 180;
export const radius = 74;
/** A gap of 2 between the parts, as a share of the ring. */
export const gap = 2 / (2 * Math.PI * radius);
