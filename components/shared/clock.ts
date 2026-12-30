import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

export const atRest = -1;
/** A time that a drawing is made from, in milliseconds since it began. atRest is the finished picture. */
export interface Clock { ms: number; listen: (tell: () => void) => () => void }
export interface Story { clock: Clock; playing: boolean; /** Play, or pause. */ press: () => void; stop: () => void; /** From one moment to another, and then it stays there. */ show: (from: number, to: number) => void; rest: () => void }

/** Draws again only when what is picked from the time changes. So of a whole drawing, only what moves is drawn. */
export function useAt<T extends string | number | boolean | undefined>(clock: Clock, pick: (ms: number) => T): T {
  const read = () => pick(clock.ms);
  return useSyncExternalStore(clock.listen, read, read);
}

/** Something that plays once, when people ask for it, and ends at rest. It can be stopped at any moment, and goes on from there. */
export function useStory(total: number, start = atRest): Story {
  const [playing, setPlaying] = useState(false);
  const all = useRef(total);
  all.current = total;
  const own = useRef<Omit<Story, 'playing'> & { on: boolean }>(undefined);
  if (!own.current) {
    const heard = new Set<() => void>();
    let turn = 0;
    const clock: Clock = { ms: start, listen: (tell) => { heard.add(tell); return () => { heard.delete(tell); }; } };
    const put = (ms: number) => { clock.ms = ms; for (const tell of [...heard]) tell(); };
    const stop = () => { turn++; it.on = false; setPlaying(false); };
    const run = (to: () => number, done: () => void) => {
      const me = ++turn;
      let last: number | undefined;
      const go = (now: number) => {
        if (me !== turn) return;
        // A page that was asleep goes on from where it was.
        const ms = Math.min(to(), clock.ms + (last === undefined ? 0 : Math.max(0, Math.min(100, now - last))));
        last = now;
        put(ms);
        if (me !== turn) return;
        if (ms < to()) requestAnimationFrame(go); else done();
      };
      requestAnimationFrame(go);
    };
    const rest = () => { stop(); put(atRest); };
    const it: Omit<Story, 'playing'> & { on: boolean } = own.current = {
      clock, stop, rest, on: false,
      press: () => {
        if (it.on) { stop(); return; }
        if (clock.ms < 0 || clock.ms >= all.current) put(0);
        it.on = true;
        setPlaying(true);
        run(() => all.current, rest);
      },
      show: (from, to) => { stop(); put(from); if (to > from) run(() => to, () => {}); },
    };
  }
  const it = own.current;
  useEffect(() => () => it.stop(), [it]);
  return { clock: it.clock, playing, press: it.press, stop: it.stop, show: it.show, rest: it.rest };
}
/** How far along something is, from 0 to 1. At rest it is done. */
export const partOf = (ms: number, from: number, long: number) => (ms < 0 ? 1 : Math.max(0, Math.min(1, (ms - from) / (long || 1))));
/** Leaves slowly, travels, and slows down as it gets there. */
export const travels = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);
/** Long enough to read some words. */
export const reading = (words: string) => 1100 + words.length * 22;
/** The last of these that has come by now. -1 is none yet. */
export function reached(starts: number[], ms: number): number { let i = -1; while (i + 1 < starts.length && starts[i + 1]! <= ms) i++; return i; }
