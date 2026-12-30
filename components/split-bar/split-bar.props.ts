import { huesFor, plain, share, sum, type Hue, type Part } from '../shared/chart-base';

export interface SplitBarProps {
  label: string;
  summary: string;
  parts: Part[];
  of?: number;
  show?: (value: number) => string;
  tall?: boolean;
  loading?: boolean;
}
export function piecesOf(parts: Part[], of: number | undefined) {
  const used = sum(parts.map((p) => Math.max(0, p.value)));
  const whole = Math.max(of ?? used, used);
  const hues = huesFor(parts);
  return { whole, left: whole - used, used, pieces: parts.map((p, i) => ({ name: p.name, value: Math.max(0, p.value), hue: hues[i] as Hue, share: share(p.value, whole) })) };
}
export const usedOf = (used: number, of: number, show: (n: number) => string = plain) => `${show(used)} of ${show(of)}`;
