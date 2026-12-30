import { clamp } from '../shared/chart-base';

export interface GaugeProps {
  label: string;
  value: number | null;
  min: number;
  max: number;
  good: [number, number];
  danger?: [number, number];
  says: string;
  show?: (value: number) => string;
  line?: boolean;
  empty?: string;
}
export type State = 'good' | 'caution' | 'negative' | 'unknown';
export function readingOf({ value, min, max, good, danger }: Pick<GaugeProps, 'value' | 'min' | 'max' | 'good' | 'danger'>) {
  const part = (n: number) => (max > min ? clamp((n - min) / (max - min), 0, 1) : 0);
  const state: State = value === null ? 'unknown' : danger && (value < danger[0] || value > danger[1]) ? 'negative' : value < good[0] || value > good[1] ? 'caution' : 'good';
  return { state, at: part(value ?? min), from: part(good[0]), to: part(good[1]) };
}
/** Three quarters of a ring, open at the bottom. */
export const box = 180, radius = 80, sweep = 0.75;
/** As a share of the whole ring, from its top. */
export const turn = (part: number) => part * sweep - sweep / 2;
