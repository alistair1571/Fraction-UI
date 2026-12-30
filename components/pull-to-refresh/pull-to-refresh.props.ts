import type { ReactNode } from 'react';
import { ago } from '../notification-list/notification-list.props';
import { clock } from '../shared/when';

export interface PullToRefreshProps {
  onRefresh: () => Promise<number | void>;
  children: ReactNode;
  updated?: string;
  label?: string;
}
export type Stage = 'rest' | 'pull' | 'full' | 'fetch' | 'new' | 'none' | 'failed';
/** How far it has to be pulled, and how far the gap stands open while it fetches. */
export const enough = 64;
export const standing = 44;
/** The list gives less the further the finger goes, so people feel the end of it. */
export const give = (by: number) => 110 * (1 - Math.exp(-Math.max(0, by) / 150));
/** A fast answer still shows for this long, so it does not flicker. */
export const least = 500;
export const staysFor: Partial<Record<Stage, number>> = { new: 1000, none: 1000, failed: 2000 };

const small = (x: string) => x.replace(/^(Just|Yesterday)/, (w) => w.toLowerCase());
export function wordsAt(stage: Stage, fresh: number, updated: string | undefined, now: Date): string {
  if (stage === 'fetch') return 'Fetching';
  if (stage === 'new') return `${fresh} new`;
  if (stage === 'none') return 'Up to date';
  if (stage === 'failed') return `No connection.${updated ? ` Last updated at ${clock(updated)}` : ''}`;
  if (updated) return `Updated ${small(ago(updated, now))}`;
  return stage === 'full' ? 'Let go to refresh' : 'Pull to refresh';
}
/** What is said aloud. Pulling is not worth a word. */
export const saidAt = (stage: Stage, words: string) => (stage === 'new' || stage === 'none' || stage === 'failed' ? words : '');
