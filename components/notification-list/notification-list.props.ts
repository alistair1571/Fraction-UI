import { useEffect, useState } from 'react';

export interface NotificationListProps {
  items: { id: string; title: string; at: string; detail?: string; read?: boolean; from?: { name: string; src?: string }; href?: string; onPress?: () => void; actions?: { label: string; onPress: () => Promise<boolean | void> }[] }[];
  onRead: (ids: string[]) => void;
  waiting?: number;
  onShow?: () => void;
  onMore?: () => Promise<void>;
  settingsHref?: string;
  loading?: boolean;
  error?: string;
  look?: 'panel' | 'page' | 'bell';
  unread?: number;
}
/** On the bell: 9, then 9+. */
export const nine = (n: number) => (n > 9 ? '9+' : String(n));
export const bellName = (n: number) => (n ? `${n} new` : 'none new');
/** One swing of the bell, in degrees, and how long it rests before the next, in milliseconds. */
export const turns = [0, 12, -10, 6, -3, 0];
export const rest = 10000;
const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const days = (at: Date, now: Date) => Math.round((day(now) - day(at)) / 86400000);
const some = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'} ago`;
/** How long ago, in the way people say it. */
export function ago(iso: string, now: Date): string {
  const at = new Date(iso);
  const minutes = Math.floor((now.getTime() - at.getTime()) / 60000);
  const time = at.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const back = days(at, now);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return some(minutes, 'minute');
  if (back <= 0) return some(Math.floor(minutes / 60), 'hour');
  if (back === 1) return `Yesterday, ${time}`;
  if (back < 7) return `${at.toLocaleDateString('en-GB', { weekday: 'long' })}, ${time}`;
  return at.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', ...(at.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) });
}
/** Today, and what came before it. */
export const parted = (items: NotificationListProps['items'], now: Date) => {
  const today = items.filter((x) => days(new Date(x.at), now) <= 0);
  return [{ name: 'Today', items: today }, { name: 'Earlier', items: items.filter((x) => !today.includes(x)) }].filter((x) => x.items.length);
};
/** The time, kept up to date once a minute. */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const timer = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(timer); }, []);
  return now;
}
const odd: Record<string, string> = { send: 'sent', keep: 'kept', stop: 'stopped', skip: 'skipped', plan: 'planned', ban: 'banned', pay: 'paid', take: 'taken', give: 'given', choose: 'chosen', let: 'let', leave: 'left', hide: 'hidden', undo: 'undone', submit: 'submitted', permit: 'permitted' };
/** What a button says once it has been done: Accept becomes Accepted. */
export function answered(label: string): string {
  const verb = label.trim().split(/\s+/)[0]!.toLowerCase();
  const past = odd[verb] ?? (verb.endsWith('e') ? `${verb}d` : /[^aeiou]y$/.test(verb) ? `${verb.slice(0, -1)}ied` : `${verb}ed`);
  return past[0]!.toUpperCase() + past.slice(1);
}
