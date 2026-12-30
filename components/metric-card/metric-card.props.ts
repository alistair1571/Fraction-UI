export interface MetricCardProps {
  label: string;
  value: string | null;
  change?: { text: string; way: 'up' | 'down' | 'same'; good?: boolean };
  trend?: { label: string; value: number; shown: string }[];
  note?: string;
  href?: string;
  loading?: boolean;
  live?: { since: string; paused?: boolean; cut?: boolean; onPause: (paused: boolean) => void };
}
type Trend = NonNullable<MetricCardProps['trend']>;
export const unknown = '–';
/** Everything on the card in one sentence. */
export const sentence = ({ label, value, change, note, loading, live }: MetricCardProps) => [label, loading ? 'loading' : value ?? 'not known', loading ? '' : note ?? change?.text, live && !loading ? (live.paused ? `paused at ${live.since}` : live.cut ? `last figure at ${live.since}` : 'live') : ''].filter(Boolean).join(', ');
/** Where each point sits, from 0 to 1 across and down. A flat line runs through the middle. */
export function pointsOf(trend: Trend): { x: number; y: number }[] {
  const values = trend.map((x) => x.value);
  const low = Math.min(...values);
  const span = Math.max(...values) - low;
  return trend.map((p, i) => ({ x: trend.length > 1 ? i / (trend.length - 1) : 1, y: span ? 1 - (p.value - low) / span : 0.5 }));
}
/** What the line shows, for people who cannot see it. */
export function described(trend: Trend): string {
  const first = trend[0], last = trend.at(-1);
  if (!first || !last) return '';
  const top = trend.reduce((a, b) => (b.value > a.value ? b : a));
  return `From ${first.shown} on ${first.label} to ${last.shown} on ${last.label}. The highest was ${top.shown} on ${top.label}.`;
}
