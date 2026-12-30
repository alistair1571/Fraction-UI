import { useEffect, useState } from 'react';

type Hue = 1 | 2 | 3 | 4 | 5;
interface Person { name: string; src?: string; doing?: string; color?: Hue; onPress?: () => void }
export interface AvatarGroupProps {
  people: Person[];
  live?: boolean;
  max?: number;
  total?: number;
  size?: 'sm' | 'md';
}

/** Who shows, how many more there are, and the sentence that is read aloud. */
export function crowd({ people, max = 3, total = people.length }: AvatarGroupProps) {
  const all = Math.max(total, people.length);
  // +1 would take the same room as the last person.
  const shown = people.slice(0, people.length === all && all <= max + 1 ? all : max);
  const more = all - shown.length;
  const names = [...shown.map((p) => p.name), ...(more ? [`${more} ${more === 1 ? 'other' : 'others'}`] : [])];
  return { shown, more, words: names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0] ?? '' };
}

/** Someone who is here now. until is when a face that has gone may leave. */
export interface Here extends Person { hue: Hue; until?: number }
const settle = (was: Here[], people: Person[], stay: number): Here[] => {
  const free = (taken: Here[]) => ([1, 2, 3, 4, 5] as const).find((h) => !taken.some((x) => x.hue === h)) ?? ((taken.length % 5) + 1) as Hue;
  const now = Date.now();
  // Whoever was here keeps their place and their colour. Someone new opens at the start.
  const next: Here[] = was.map(({ until, ...x }) => { const same = people.find((p) => p.name === x.name); return same ? { ...same, hue: same.color ?? x.hue } : { ...x, until: until ?? now + stay }; });
  for (const p of people) if (!was.some((x) => x.name === p.name)) { const one = { ...p, hue: p.color ?? free(next) }; if (was.length) next.unshift(one); else next.push(one); }
  return next.filter((x) => !x.until || x.until > now);
};
/** Who is here. A face that goes stays for ten seconds first, so a lost connection does not make it flicker. */
export function useHere(people: Person[], stay = 10000): Here[] {
  const [here, set] = useState(() => settle([], people, stay));
  useEffect(() => { set((was) => settle(was, people, stay)); }, [people, stay]);
  const soonest = Math.min(...here.map((x) => x.until ?? Infinity));
  useEffect(() => {
    if (soonest === Infinity) return;
    const timer = setTimeout(() => set((was) => was.filter((x) => !x.until || x.until > Date.now())), Math.max(0, soonest - Date.now()) + 20);
    return () => clearTimeout(timer);
  }, [soonest]);
  return here;
}
