import { useRef, type MouseEvent, type PointerEvent } from 'react';

/** A hand on something: how far it has gone since it came down, and how fast it was going in the end, in pixels a millisecond. */
export interface Held { dx: number; dy: number; /** Since the last move. */ mx: number; my: number; vx: number; vy: number; /** It moved, so it is not a press. */ far: boolean }
interface Does { off?: boolean | undefined; /** What is held has things of its own to press, so it is only taken once the hand has moved. */ late?: boolean; /** False when it is not for us. */ down?: (e: PointerEvent<HTMLElement>) => boolean | void; move?: (e: PointerEvent<HTMLElement>, held: Held) => void; up?: (e: PointerEvent<HTMLElement>, held: Held) => void }

/** Follows a mouse or a finger that came down on an element, wherever it goes after that. */
export function useHand({ off, late, down, move, up }: Does) {
  const now = useRef<(Held & { x: number; y: number; lx: number; ly: number; t: number }) | null>(null);
  const end = (e: PointerEvent<HTMLElement>) => {
    const h = now.current;
    now.current = null;
    if (!h) return;
    // It stopped before it let go.
    if (e.timeStamp - h.t > 80) h.vx = h.vy = 0;
    up?.(e, h);
  };
  return {
    // The browser would move focus to whatever is under the mouse. down says where it goes.
    onMouseDown: (e: MouseEvent) => { if (!off && !late) e.preventDefault(); },
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (off || e.button !== 0 || down?.(e) === false) return;
      if (!late) e.currentTarget.setPointerCapture?.(e.pointerId);
      now.current = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: e.timeStamp, dx: 0, dy: 0, mx: 0, my: 0, vx: 0, vy: 0, far: false };
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const h = now.current;
      if (!h) return;
      const time = Math.max(1, e.timeStamp - h.t);
      h.mx = e.clientX - h.lx; h.my = e.clientY - h.ly;
      h.dx = e.clientX - h.x; h.dy = e.clientY - h.y;
      h.vx = h.vx * 0.6 + (h.mx / time) * 0.4; h.vy = h.vy * 0.6 + (h.my / time) * 0.4;
      h.lx = e.clientX; h.ly = e.clientY; h.t = e.timeStamp;
      if (!h.far && Math.hypot(h.dx, h.dy) > 3) { h.far = true; if (late) e.currentTarget.setPointerCapture?.(e.pointerId); }
      move?.(e, h);
    },
    onPointerUp: end,
    onPointerCancel: end,
  };
}
export const toRem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
