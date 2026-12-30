import { useRef } from 'react';
import type { MetricCardProps } from './metric-card.props';

export type Live = NonNullable<MetricCardProps['live']>;
/** While it is paused the card keeps the last figure, and new ones wait. */
export function usePaused(props: MetricCardProps): MetricCardProps {
  const kept = useRef(props);
  const { live } = props;
  if (!live?.paused) { kept.current = props; return props; }
  return { ...kept.current, live: { ...live, since: kept.current.live?.since ?? live.since } };
}
export const stateOf = ({ paused, cut }: Live) => (paused ? 'paused' : cut ? 'cut' : 'live');
export const wordsOf = (live: Live) => ({ live: 'Live', paused: `Paused at ${live.since}`, cut: `Last figure at ${live.since}` })[stateOf(live)];
