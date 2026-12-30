import { useEffect, useRef, type RefObject } from 'react';
import { moves } from './motion.web';

/** Red, green and blue, ready to go inside rgba(). */
export interface Inks { ink: string; muted: string; rest: string; ground: string }
/** A canvas, and where the pointer is on it: x and y a little late, near from 0 to 1 for how much it counts, held for how long it has been down. */
export interface Field { w: number; h: number; x: number; y: number; near: number; held: number; /** Something points at it now. */ here: boolean }
export interface Drawing { draw: (g: CanvasRenderingContext2D, f: Field, inks: Inks) => void; /** Moves what is drawn on by so many milliseconds. True while there is more to come. */ step?: (f: Field, ms: number) => boolean; /** It has another size now. */ sized?: (f: Field) => void; /** What points at it does something. */ met?: (f: Field) => void; /** How late it follows, in milliseconds. */ lag?: number }
export interface Running { field: Field; run: () => void; paint: () => void }

export const within = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
/** How large something is on the screen beside its own size. It is not 1 when a page draws it smaller, as a preview does. */
export const scaleOf = (el: HTMLElement) => { const { width } = el.getBoundingClientRect(); return el.offsetWidth && width ? width / el.offsetWidth : 1; };
/** Where a pointer is in something, in its own pixels. */
export const spotIn = (el: HTMLElement, e: { clientX: number; clientY: number }) => { const r = el.getBoundingClientRect(), k = scaleOf(el); return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }; };
/** Chance that falls the same way every time, so that every visit draws the same picture. */
export const dice = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) || 0).join(',');

/**
 * A drawing that answers a pointer. It is drawn once at rest, and after that only while something moves.
 * box is what is pointed at. With reduced motion it stays at rest, unless run is called.
 */
export function useField(box: RefObject<HTMLElement | null>, canvas: RefObject<HTMLCanvasElement | null>, drawing: Drawing): RefObject<Running | null> {
  const latest = useRef(drawing);
  latest.current = drawing;
  const running = useRef<Running>(null);
  useEffect(() => {
    const el = box.current!, c = canvas.current!;
    // A page drawn for a test has no canvas to draw on.
    let g: CanvasRenderingContext2D | null = null;
    try { g = c.getContext('2d'); } catch { /* It stays bare. */ }
    if (!g) return;
    const pen = g;
    const f: Field = { w: 0, h: 0, x: 0, y: 0, near: 0, held: 0, here: false };
    const to = { x: 0, y: 0, near: 0, held: 0 };
    let inks: Inks, frame = 0, last = 0, seen = true, later: ReturnType<typeof setTimeout> | undefined;
    const read = () => { const s = getComputedStyle(c), get = (n: string) => rgb(s.getPropertyValue(`--color-${n}`).trim()); inks = { ink: get('ink'), muted: get('ink-muted'), rest: get('data-rest'), ground: get('canvas') }; };
    const sharp = () => Math.min(2, devicePixelRatio || 1);
    const paint = () => { const r = sharp(); pen.setTransform(r, 0, 0, r, 0, 0); pen.clearRect(0, 0, f.w, f.h); latest.current.draw(pen, f, inks); };
    const loop = (now: number) => {
      const ms = Math.min(40, now - last || 16);
      last = now;
      const late = 1 - Math.exp(-ms / (latest.current.lag ?? 90));
      f.x += (to.x - f.x) * late;
      f.y += (to.y - f.y) * late;
      f.near += (to.near - f.near) * (1 - Math.exp(-ms / 160));
      f.held += (to.held - f.held) * (1 - Math.exp(-ms / (to.held ? 420 : 170)));
      const follows = Math.abs(to.x - f.x) + Math.abs(to.y - f.y) > 0.2 || Math.abs(to.near - f.near) > 0.004 || Math.abs(to.held - f.held) > 0.004;
      const more = latest.current.step?.(f, ms);
      paint();
      frame = seen && (follows || more) ? requestAnimationFrame(loop) : 0;
    };
    const run = () => { if (frame || !seen) return; last = performance.now(); frame = requestAnimationFrame(loop); };
    const size = () => {
      const w = c.clientWidth, h = c.clientHeight, r = sharp();
      if (!w || !h || (w === f.w && h === f.h)) return;
      f.w = w; f.h = h; c.width = w * r; c.height = h * r;
      latest.current.sized?.(f);
      paint();
    };
    const at = (e: PointerEvent) => {
      if (!moves(el)) return;
      Object.assign(to, spotIn(c, e), { near: 1 });
      f.here = true;
      if (f.near < 0.02) { f.x = to.x; f.y = to.y; }
      latest.current.met?.(f);
      run();
    };
    const off = () => { to.near = to.held = 0; f.here = false; run(); };
    const move = (e: PointerEvent) => { if (e.pointerType !== 'touch') at(e); };
    const down = (e: PointerEvent) => { clearTimeout(later); at(e); if (f.here && !(e.target as Element).closest('button, a')) to.held = 1; };
    const up = (e: PointerEvent) => { to.held = 0; run(); if (e.pointerType === 'touch') later = setTimeout(off, 700); };
    const leave = (e: PointerEvent) => { if (e.pointerType !== 'touch') off(); };
    const on = [['pointermove', move], ['pointerdown', down], ['pointerup', up], ['pointercancel', off], ['pointerleave', leave]] as const;
    for (const [name, does] of on) el.addEventListener(name, does as EventListener);
    read();
    size();
    running.current = { field: f, run, paint };
    const again = () => { read(); paint(); };
    const sizes = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(size);
    sizes?.observe(c);
    // Out of sight nothing is drawn. It comes to rest once it is back.
    const sight = typeof IntersectionObserver === 'undefined' ? undefined : new IntersectionObserver(([x]) => { seen = x!.isIntersecting; if (seen) off(); });
    sight?.observe(c);
    const mode = new MutationObserver(again);
    for (let up: Element | null = el; up; up = up.parentElement) if (up.hasAttribute('data-theme') || up === document.documentElement) mode.observe(up, { attributes: true, attributeFilter: ['data-mode', 'data-theme', 'class'] });
    const dark = window.matchMedia?.('(prefers-color-scheme: dark)');
    dark?.addEventListener?.('change', again);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(later);
      for (const [name, does] of on) el.removeEventListener(name, does as EventListener);
      sizes?.disconnect(); sight?.disconnect(); mode.disconnect();
      dark?.removeEventListener?.('change', again);
      running.current = null;
    };
  }, [box, canvas]);
  return running;
}
