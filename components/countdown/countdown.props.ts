import { useEffect, useRef, useState } from 'react';

export interface CountdownProps {
  to: string;
  label: string;
  over: string;
  look?: 'large' | 'line';
  now?: string;
  onOver?: () => void;
  onMore?: () => void;
  locale?: string;
}
const day = 86400;
export type Unit = 'days' | 'hours' | 'minutes' | 'seconds';
const two = (n: number) => String(n).padStart(2, '0');
/** What shows, by how far away it is. Seconds far away are only noise. */
export const partsOf = (left: number): { unit: Unit; value: string; name: string; on: boolean }[] => {
  const n = { days: Math.floor(left / day), hours: Math.floor((left % day) / 3600), minutes: Math.floor((left % 3600) / 60), seconds: left % 60 };
  const far = left >= day;
  return (Object.keys(n) as Unit[]).map((unit) => ({ unit, value: unit === 'days' ? String(n.days) : two(n[unit]), name: n[unit] === 1 ? unit.slice(0, -1) : unit, on: far ? unit === 'days' || unit === 'hours' : unit !== 'days' }));
};
/** 9:42, or 1:04:10. Days are said in words. */
export const shortOf = (left: number) => { if (left >= day) { const d = Math.floor(left / day), h = Math.floor((left % day) / 3600); return `${d} ${d === 1 ? 'day' : 'days'}${h ? ` ${h} ${h === 1 ? 'hour' : 'hours'}` : ''}`; } const h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60); return h ? `${h}:${two(m)}:${two(left % 60)}` : `${m}:${two(left % 60)}`; };
/** How long is left, as someone would say it. */
export const spokenLeft = (left: number) => partsOf(left).filter((p) => p.on && Number(p.value)).map((p) => `${Number(p.value)} ${p.name}`).join(' ') || '0 seconds';
/** The moment in words: Monday 14 June at 10:00. A server and a browser may be in different places, so the zone it was written in is used. */
export function dateOf(to: string, locale: string): string {
  const zone = /([+-]\d{2}):?(\d{2})$|Z$/.exec(to);
  const off = zone?.[1] ? (Number(zone[1]) * 60 + Math.sign(Number(zone[1]) || 1) * Number(zone[2])) * 60000 : 0;
  const at = new Date(Date.parse(to) + off);
  const say = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...o, timeZone: 'UTC' }).format(at);
  return `${say({ weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')} at ${say({ hour: '2-digit', minute: '2-digit' })}`;
}

// ---- One clock for all of them on a page ----
const all = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;
const tick = () => { all.forEach((f) => f()); timer = all.size ? setTimeout(tick, 1000 - (Date.now() % 1000) + 5) : undefined; };
/** A tab at the back is not counted for. An app has no such thing. */
const page = (globalThis as { document?: { hidden: boolean; addEventListener?: (name: string, f: () => void) => void; removeEventListener?: (name: string, f: () => void) => void } }).document;
const wake = () => { clearTimeout(timer); timer = undefined; if (!page?.hidden) tick(); };
export const everySecond = (f: () => void) => {
  if (!all.size) page?.addEventListener?.('visibilitychange', wake);
  all.add(f);
  timer ??= setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
  return () => { all.delete(f); if (!all.size) { clearTimeout(timer); timer = undefined; page?.removeEventListener?.('visibilitychange', wake); } };
};

/** How many seconds are left, counted from the time on the server if it is given. undefined until the page is alive, unless now is given. */
export function useLeft({ to, now, onOver }: Pick<CountdownProps, 'to' | 'now' | 'onOver'>) {
  const end = Date.parse(to);
  const secondsTo = (from: number) => Math.max(0, Math.ceil((end - from) / 1000));
  const [left, setLeft] = useState<number | undefined>(() => (now ? secondsTo(Date.parse(now)) : undefined));
  const done = useRef<string>(undefined);
  const tell = useRef(onOver);
  useEffect(() => { tell.current = onOver; });
  useEffect(() => {
    const off = now ? Date.parse(now) - Date.now() : 0;
    const read = () => { const n = secondsTo(Date.now() + off); setLeft(n); if (!n && done.current !== to) { done.current = to; tell.current?.(); } };
    read();
    return everySecond(read);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- now is only the start
  }, [to]);
  // Said at ten minutes, at two, and at the end. Never each second.
  const mark = left === undefined ? 0 : left === 0 ? 3 : left <= 120 ? 2 : left <= 600 ? 1 : 0;
  const first = useRef<number>(undefined);
  const [said, setSaid] = useState('');
  useEffect(() => { if (left === undefined) return; if (first.current === undefined) { first.current = mark; return; } if (first.current !== mark) { first.current = mark; setSaid(mark === 3 ? 'over' : mark ? spokenLeft(left) : ''); } }, [mark, left]);
  return { left, said };
}
