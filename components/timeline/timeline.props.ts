import type { IconName } from '../icon/icons';

export interface TimelineProps {
  label: string;
  items: { id: string; title: string; at: string; by?: { name: string; src?: string }; detail?: string; change?: { from: string; to: string }; icon?: IconName; tone?: 'positive' | 'negative' | 'caution'; href?: string; also?: string[] }[];
  order?: 'newest' | 'oldest';
  onMore?: () => Promise<void>;
  loading?: boolean;
}
export type Event = TimelineProps['items'][number];

const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
export const dayName = (at: Date) => at.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export const timeOf = (at: Date) => at.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
/** Today, Yesterday or 4 March, with the year when it is not this one. */
export function dayOf(at: Date, now: Date): string {
  const back = Math.round((start(now) - start(at)) / 86400000);
  if (back === 0) return 'Today';
  if (back === 1) return 'Yesterday';
  return at.getFullYear() === now.getFullYear() ? at.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : dayName(at);
}
/** The events in order, under the day each happened. */
export function byDay(items: Event[], order: 'newest' | 'oldest', now: Date): { day: string; key: string; items: Event[] }[] {
  const way = order === 'newest' ? -1 : 1;
  const out: { day: string; key: string; items: Event[] }[] = [];
  // Two at the same moment stay as they were given.
  for (const x of [...items].sort((a, b) => way * (new Date(a.at).getTime() - new Date(b.at).getTime()))) {
    const at = new Date(x.at);
    const key = String(start(at));
    if (out.at(-1)?.key !== key) out.push({ key, day: dayOf(at, now), items: [] });
    out.at(-1)!.items.push(x);
  }
  return out;
}
/** The ones that have happened since it opened. Older ones that were fetched are not news. */
export function newOnes(items: Event[], known: ReadonlySet<string>, latest: number): Event[] {
  return items.filter((x) => !known.has(x.id) && new Date(x.at).getTime() >= latest);
}
export const latestOf = (items: Event[]) => Math.max(0, ...items.map((x) => new Date(x.at).getTime()));
