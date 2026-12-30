import { useEffect, useRef, useState } from 'react';
import { daysIn, inside, joined, monthsOf, opensAt, orderOf, split, yearsOf, type Reel, type Turned } from './turns';

/** The three reels of a date. What they show may be a day there is not, for as long as one is still turning. */
export function useReels({ value, onPick, min, max, locale }: { value: string | null; onPick: (day: string) => void; min?: string | undefined; max?: string | undefined; locale: string }) {
  const [at, setAt] = useState<Turned>(() => split(opensAt(value, min, max)));
  const sent = useRef(value);
  // Typed in the field, or set from outside.
  useEffect(() => { if (value && value !== sent.current) { sent.current = value; setAt(split(value)); } }, [value]);
  const now = useRef(at);
  now.current = at;
  const [years] = useState(() => yearsOf(joined(at), min, max));
  const [y, m, d] = at;
  const pick = (next: Turned) => { const day = inside(joined(next), min, max); if (day !== sent.current) { sent.current = day; onPick(day); } };
  const turn = (reel: Reel, i: number) => {
    const next: Turned = [...now.current];
    if (reel === 'year') next[0] = years[i]!; else if (reel === 'month') next[1] = i + 1; else next[2] = i + 1;
    // A shorter month turns the days back to the last there is.
    next[2] = Math.min(next[2], daysIn(next[0], next[1]));
    now.current = next;
    setAt(next);
    pick(next);
  };
  const months = monthsOf(locale);
  const all: Record<Reel, { label: string; items: string[]; at: number }> = {
    day: { label: 'Day', items: Array.from({ length: daysIn(y, m) }, (_, i) => String(i + 1)), at: Math.min(d, daysIn(y, m)) - 1 },
    month: { label: 'Month', items: months, at: m - 1 },
    year: { label: 'Year', items: years.map(String), at: years.indexOf(y) },
  };
  return {
    reels: orderOf(locale).map((id) => ({ id, ...all[id] })),
    turn,
    /** Everything has stopped: a date past a limit turns back to it. */
    rest: () => { const day = inside(joined(now.current), min, max); if (day !== joined(now.current)) setAt(split(day)); },
    /** What the band shows, for people who are happy with it as it is. */
    take: () => { if (!value) pick(now.current); },
  };
}
