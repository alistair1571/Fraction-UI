import { useEffect, useRef } from 'react';

export interface Coast { /** Where it is. */ at: number; /** There at once. */ set: (x: number) => void; /** Slows to a stop there. With no time it is there at once. */ to: (x: number, ms: number, done?: () => void) => void; stop: () => void }
/** A number that a hand moves, and that runs on by itself when it is let go. put draws it, and is called for every step of the way. */
export function useCoast(start: number, put: (x: number) => void): Coast {
  const latest = useRef(put);
  latest.current = put;
  const own = useRef<Coast>(undefined);
  if (!own.current) {
    let frame = 0;
    const it: Coast = {
      at: start,
      set: (x) => { it.stop(); it.at = x; latest.current(x); },
      stop: () => { if (frame) cancelAnimationFrame(frame); frame = 0; },
      to: (x, ms, done) => {
        it.stop();
        if (!ms || typeof requestAnimationFrame === 'undefined') { it.set(x); done?.(); return; }
        const from = it.at;
        let began: number | undefined;
        const go = (now: number) => {
          began ??= now;
          const part = Math.min(1, (now - began) / ms);
          it.at = part === 1 ? x : from + (x - from) * (1 - (1 - part) ** 4);
          latest.current(it.at);
          if (part < 1) frame = requestAnimationFrame(go); else { frame = 0; done?.(); }
        };
        frame = requestAnimationFrame(go);
      },
    };
    own.current = it;
  }
  const it = own.current;
  useEffect(() => () => it.stop(), [it]);
  return it;
}
