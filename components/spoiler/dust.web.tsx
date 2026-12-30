import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { dice, scaleOf, useField, within, type Drawing } from '../shared/field.web';
import { blows, dustOver, gathers, type Speck } from './spoiler.props';

const round = 12;
export interface From { x: number; y: number }
/** The dust over what is hidden. It clears outwards from where it was pressed, and gathers back to there. */
export function Dust({ box, words, block, seed, shown, from, came, onGone }: { box: RefObject<HTMLElement | null>; words: RefObject<HTMLElement | null>; block: boolean; seed: number; shown: boolean; from: RefObject<From | undefined>; /** It was not there a moment ago. */ came: boolean; onGone: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const gone = useRef(onGone);
  gone.current = onGone;
  const own = useMemo(() => {
    let specks: Speck[] = [], wave: { x: number; y: number; r: number; max: number; v: number } | undefined;
    const fill = () => {
      const at = canvas.current!.getBoundingClientRect(), k = scaleOf(canvas.current!), chance = dice(seed * 97 + 3);
      const patches = (block ? [box.current!.getBoundingClientRect()] : [...words.current!.getClientRects()]).map((r) => ({ x: (r.left - at.left) / k, y: (r.top - at.top) / k, w: r.width / k, h: r.height / k }));
      specks = dustOver(patches, block, chance);
    };
    const drawing: Drawing = {
      sized: fill,
      draw: (g, f, inks) => {
        for (const p of specks) {
          const dx = p.x - f.x, dy = p.y - f.y, far = Math.hypot(dx, dy) || 1;
          let { x, y, dark } = p;
          if (wave) {
            const ux = p.x - wave.x, uy = p.y - wave.y, out = Math.hypot(ux, uy) || 1, k = within((wave.r - out - p.late * 30) / 60, 0, 1);
            if (k >= 1) continue;
            x += (ux / out) * k * 18;
            y += (uy / out) * k * 12 - k * k * 8;
            dark *= 1 - k;
          } else if (f.near > 0.01) {
            const by = f.near * Math.exp(-((far / (block ? 70 : 26)) ** 2));
            dark *= 1 - 0.45 * by;
            x += (dx / far) * by * 5;
            y += (dy / far) * by * 5;
          }
          g.fillStyle = `rgba(${inks.muted},${dark.toFixed(2)})`;
          g.fillRect(x, y, p.size * 1.25, p.size * 1.25);
        }
      },
      step: (_, ms) => {
        if (!wave) return false;
        wave.r += wave.v * ms;
        if (wave.v > 0 && wave.r > wave.max) { specks = []; gone.current(); return false; }
        if (wave.v < 0 && wave.r <= 0) { wave = undefined; return false; }
        return true;
      },
    };
    const blow = (away: boolean) => {
      const c = canvas.current!, w = c.clientWidth, h = c.clientHeight, { x, y } = from.current ?? { x: w / 2, y: h / 2 };
      const max = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 90;
      wave = { x, y, max, r: wave?.r ?? (away ? 0 : max), v: away ? max / blows(block) : -max / gathers };
    };
    return { drawing, blow, fill };
  }, [box, words, block, seed, from]);

  // The canvas lies over the lines, which are not one box when they break.
  const place = () => {
    const c = canvas.current!, lines = [...(words.current?.getClientRects() ?? [])];
    if (block || !lines.length) return;
    const left = Math.min(...lines.map((r) => r.left)), top = Math.min(...lines.map((r) => r.top)), first = lines[0]!;
    Object.assign(c.style, { left: `${left - first.left - round}px`, top: `${top - first.top - round}px`, width: `${Math.max(...lines.map((r) => r.right)) - left + 2 * round}px`, height: `${Math.max(...lines.map((r) => r.bottom)) - top + 2 * round}px` });
  };
  useLayoutEffect(place, []);
  const field = useField(box, canvas, own.drawing);
  useLayoutEffect(() => {
    const again = () => { if (!canvas.current || !words.current) return; place(); own.fill(); field.current?.paint(); };
    let live = true;
    document.fonts?.ready.then(() => { if (live) again(); });
    // The line breaks elsewhere when the text round it is another width.
    let up = box.current!.parentElement;
    while (up && getComputedStyle(up).display === 'inline') up = up.parentElement;
    const sizes = typeof ResizeObserver === 'undefined' || !up ? undefined : new ResizeObserver(again);
    if (up) sizes?.observe(up);
    return () => { live = false; sizes?.disconnect(); };
  }, [own]);
  const was = useRef(came ? !shown : shown);
  // The field above starts after the page is drawn, so this waits for it too.
  useLayoutEffect(() => {
    if (was.current === shown) return;
    const start = requestAnimationFrame(() => { was.current = shown; if (!field.current) { if (shown) gone.current(); return; } own.blow(shown); field.current.run(); });
    return () => cancelAnimationFrame(start);
  }, [shown, own]);
  return <canvas ref={canvas} aria-hidden="true" />;
}
