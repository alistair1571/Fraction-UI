import { useLayoutEffect, useRef, type RefObject } from 'react';
import { icons, type IconName } from '../icon/icons';
import { curveOf } from './curve';
import { moves, play, timing } from './motion.web';
import { turnOf } from './turn-lines';

const make = (tag: string, attrs: Record<string, string>) => { const el = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v); return el; };
const group = (name?: IconName) => { const g = make('g', { 'data-turn': '' }); g.style.cssText = 'transform-box:view-box;transform-origin:center'; if (name) g.append(...icons[name].map(([tag, attrs]) => make(tag, attrs))); return g; };
const running = new WeakMap<Element, () => void>();

/** Turns one icon into another inside its svg. The real one is there all along, and shows again at the end. */
function turn(svg: SVGSVGElement, from: IconName, to: IconName) {
  running.get(svg)?.();
  if (!svg.animate) return;
  // What was pressed bounces. What changed by itself only moves.
  const how = svg.closest('button, a, label') && moves(svg) ? 'touch' : 'move-fast';
  const still = !moves(svg);
  const { ms, curve } = timing(svg, still ? 'effect' : how);
  if (!ms) return;
  const draw = still ? undefined : turnOf(from, to);
  const parts = draw ? [group()] : [group(from), group(to)];
  svg.append(...parts);
  svg.dataset.turning = '';
  let frame = 0;
  const end = () => { cancelAnimationFrame(frame); clearTimeout(timer); running.delete(svg); parts.forEach((g) => g.remove()); delete svg.dataset.turning; };
  const timer = setTimeout(end, ms + 40);
  running.set(svg, end);
  if (!draw) {
    const go = play(parts[0]!, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.4)' }], 'effect-fast');
    go?.effect?.updateTiming({ fill: 'forwards' });
    play(parts[1]!, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: 'none' }], how);
    return;
  }
  const lines = draw(0).map((d) => make('path', { d }));
  parts[0]!.append(...lines);
  const ease = curveOf(curve.match(/-?[\d.]+/g)!.map(Number) as unknown as [number, number, number, number]);
  let start: number | undefined;
  const step = (at: number) => {
    start ??= at;
    const part = Math.min(1, (at - start) / ms);
    draw(ease(part)).forEach((d, i) => lines[i]!.setAttribute('d', d));
    if (part < 1) frame = requestAnimationFrame(step); else end();
  };
  frame = requestAnimationFrame(step);
}

/** An icon that changes its meaning turns into the new one. Nothing moves the first time. */
export function useTurn(ref: RefObject<SVGSVGElement | null>, name: IconName) {
  const last = useRef(name);
  useLayoutEffect(() => {
    const was = last.current;
    last.current = name;
    if (was !== name && ref.current) turn(ref.current, was, name);
  }, [ref, name]);
}
