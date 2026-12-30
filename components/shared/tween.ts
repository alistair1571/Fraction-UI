import { useEffect, useRef, useState } from 'react';
import { curveOf } from './curve';

interface Time { ms: number; curve: readonly [number, number, number, number] }
/**
 * Numbers that move to where they should be, all together. A drawing made of them then changes shape as one.
 * They are there from the start, and only move when they change. Caught on the way, they turn round from where they are.
 * time says how long, at the moment it starts. With none they are there at once. A different number of them is another drawing, so that is at once too.
 */
export function useTween(to: number[], time: () => Time): number[] {
  const [, draw] = useState(0);
  const now = useRef(to);
  const goal = useRef(to);
  const ask = useRef(time);
  ask.current = time;
  const key = to.join();
  if (to.length !== now.current.length) { now.current = to; goal.current = to; }
  useEffect(() => {
    if (goal.current.join() === key) return;
    goal.current = to;
    const from = now.current;
    const { ms, curve } = ask.current();
    if (!ms) { now.current = to; draw((n) => n + 1); return; }
    const ease = curveOf(curve);
    let start: number | undefined, frame = 0;
    const go = (at: number) => {
      start ??= at;
      const part = Math.min(1, (at - start) / ms);
      const e = ease(part);
      now.current = part === 1 ? to : to.map((v, i) => { const f = from[i]!; return Number.isFinite(f) && Number.isFinite(v) ? f + (v - f) * e : v; });
      draw((n) => n + 1);
      if (part < 1) frame = requestAnimationFrame(go);
    };
    frame = requestAnimationFrame(go);
    return () => cancelAnimationFrame(frame);
    // key stands for the numbers in to.
  }, [key]);
  return now.current;
}
