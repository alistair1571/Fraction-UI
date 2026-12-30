import { useLayoutEffect, useState, type RefObject } from 'react';

const spare = 12;
/** Which lines of a long list are in view, when each is as high as the first. on is false for a short one, and then all are drawn. */
export function useView(ref: RefObject<HTMLElement | null>, count: number, on: boolean, start = 40): { from: number; to: number; before: number; after: number; show: (index: number) => void } {
  const [part, setPart] = useState({ from: 0, to: start, high: 0 });
  useLayoutEffect(() => {
    if (!on) return;
    let frame = 0;
    const look = () => {
      frame = 0;
      const box = ref.current;
      const high = box?.querySelector<HTMLElement>('[data-high]')?.offsetHeight ?? 0;
      if (!box || !high) return;
      const top = box.getBoundingClientRect().top;
      const from = Math.max(0, Math.floor(-top / high) - spare);
      const to = Math.min(count, Math.ceil((innerHeight - top) / high) + spare);
      setPart((was) => (was.from === from && was.to === to && was.high === high ? was : { from, to: Math.max(from, to), high }));
    };
    const soon = () => { frame ||= requestAnimationFrame(look); };
    look();
    addEventListener('scroll', soon, { capture: true, passive: true });
    addEventListener('resize', soon);
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', soon, true); removeEventListener('resize', soon); };
  }, [ref, count, on]);
  if (!on) return { from: 0, to: count, before: 0, after: 0, show: () => {} };
  const from = Math.min(part.from, Math.max(0, count - 1));
  const to = Math.min(count, Math.max(part.to, from + 1));
  return { from, to, before: from * part.high, after: (count - to) * part.high, show: (i) => setPart((was) => (i >= was.from && i < was.to ? was : { ...was, from: Math.max(0, i - spare), to: Math.min(count, i + spare + 1) })) };
}
