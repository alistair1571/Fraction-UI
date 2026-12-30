import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { faded } from './faded';

export type How = 'effect-fast' | 'effect' | 'effect-slow' | 'move-fast' | 'move' | 'move-slow' | 'touch' | 'enter' | 'leave' | 'enter-small' | 'leave-small';
/** The time and curve of a motion token, read from the page. With reduced motion everything that moves takes 0, and only effects are left. */
export function timing(el: Element, how: How): { ms: number; curve: string } {
  const [, n = '0', unit, curve] = /^([\d.]+)(m?s)\s*(.*)$/.exec(getComputedStyle(el).getPropertyValue(`--motion-${how}`).trim()) ?? [];
  return { ms: parseFloat(n) * (unit === 's' ? 1000 : 1), curve: curve || 'ease' };
}
/** Whether things may move here. Where they may not, a fade says it instead. */
export const moves = (el: Element) => timing(el, 'move').ms > 0;

/** Moves an element once. Where people asked for less motion, only the fading in it is left. */
export function play(el: Element, frames: Keyframe[], how: How = 'move', times = 1): Animation | undefined {
  if (!el.animate) return undefined;
  const t = timing(el, how);
  if (t.ms) return el.animate(frames, { duration: t.ms * times, easing: t.curve });
  const fades = frames.filter((f) => f.opacity !== undefined);
  const fade = timing(el, 'effect');
  return fade.ms && fades.length > 1 ? el.animate(fades.map(({ opacity }) => ({ opacity: opacity! })), { duration: fade.ms, easing: fade.curve }) : undefined;
}

/** A short shake of the head, for an answer that was wrong. Always say why in words as well. */
export function shake(el: Element) {
  const by = parseFloat(getComputedStyle(el).getPropertyValue('--space-tight')) || 0;
  play(el, [0, -1, 1, -0.6, 0.6, -0.2, 0].map((n) => ({ transform: `translateX(${n * by}px)` })), 'move');
}

/** False at first, and true from the first time value changes. Things that are there from the start should not perform. */
export function useMoved(value: unknown): boolean {
  const [first] = useState(value);
  const moved = useRef(false);
  if (value !== first) moved.current = true;
  return moved.current;
}

/** The box grows or shrinks to its new height when what it holds changes. */
export function useGrow(ref: RefObject<HTMLElement | null>) {
  const was = useRef<number>(undefined);
  const run = useRef<Animation>(undefined);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) { was.current = undefined; return; }
    const from = run.current?.playState === 'running' ? el.offsetHeight : was.current;
    run.current?.cancel();
    const to = el.offsetHeight;
    was.current = to;
    if (from === undefined || from === to) return;
    run.current = play(el, [{ height: `${from}px`, overflow: 'clip' }, { height: `${to}px`, overflow: 'clip' }], 'move-fast');
  });
}

/** A copy that nobody can reach or hear, for something React has already taken away. */
function ghostOf(el: HTMLElement): HTMLElement {
  const copy = el.cloneNode(true) as HTMLElement;
  for (const x of [copy, ...copy.querySelectorAll('*')]) for (const name of ['id', 'name', 'role', 'autofocus']) x.removeAttribute(name);
  copy.inert = true;
  copy.setAttribute('aria-hidden', 'true');
  copy.dataset.leaving = '';
  return copy;
}

/**
 * Call it from the clean-up of a layout effect. The element goes at once, and a copy with data-leaving stays for as long as its own CSS animation lasts.
 * So nothing that uses the element has to wait for it.
 */
export function leaveBehind(el: HTMLElement) {
  const parent = el.parentElement;
  if (!parent || !el.animate || !timing(el, 'effect').ms) return;
  const scrolled = [...el.querySelectorAll('*')].map((x) => x.scrollTop);
  queueMicrotask(() => {
    // Still there: React only ran the effect again. No parent: the page itself has gone.
    if (el.isConnected || !parent.isConnected) return;
    const copy = ghostOf(el);
    parent.append(copy);
    if (copy.popover) copy.showPopover?.();
    copy.querySelectorAll('*').forEach((x, i) => { if (scrolled[i]) x.scrollTop = scrolled[i]; });
    faded([copy, copy.firstElementChild], () => copy.remove());
  });
}

interface Place { x: number; y: number; width: number; height: number }
/**
 * The children of a box move to their new places when some are added, removed or put in another order.
 * New ones pop in and old ones shrink away. The box needs position: relative.
 * of picks the elements when they are not the children themselves. way is how one comes and goes: side from the end of the line, drop from above, rise from below and one after another, none for at once.
 */
export function useMoves(ref: RefObject<HTMLElement | null>, { of, way = 'pop' }: { of?: string; way?: 'pop' | 'side' | 'drop' | 'rise' | 'none' } = {}) {
  const places = useRef<Map<HTMLElement, Place>>(undefined);
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) { places.current = undefined; return; }
    const before = places.current;
    const now = new Map<HTMLElement, Place>();
    const by = parseFloat(getComputedStyle(box).getPropertyValue('--space-group')) || 0;
    const away = { pop: 'scale(0.7)', side: `translateX(${by}px)`, drop: `translateY(${-by}px)`, rise: `translateY(${parseFloat(getComputedStyle(box).getPropertyValue('--space-related')) || 0}px)`, none: 'none' }[way];
    const next = parseFloat(getComputedStyle(box).getPropertyValue('--motion-step')) || 0;
    let came = 0;
    for (const el of (of ? box.querySelectorAll<HTMLElement>(of) : box.children) as Iterable<HTMLElement>) if (el.dataset.leaving === undefined) now.set(el, { x: el.offsetLeft, y: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight });
    places.current = now;
    if (!before) return;
    for (const [el, at] of now) {
      const was = before.get(el);
      if (!was) { if (way === 'none') continue;
        const run = play(el, [{ opacity: 0, transform: away }, { opacity: 1, transform: 'none' }], way === 'pop' ? 'touch' : way === 'rise' ? 'enter-small' : 'move');
        if (way === 'rise' && moves(el)) run?.effect?.updateTiming({ delay: Math.min(came++, 6) * next, fill: 'backwards' });
      }
      else if (was.x !== at.x || was.y !== at.y) play(el, [{ transform: `translate(${was.x - at.x}px, ${was.y - at.y}px)` }, { transform: 'none' }], 'move-fast');
    }
    for (const [el, was] of before) {
      if (now.has(el) || !el.animate || way === 'none') continue;
      const copy = ghostOf(el);
      Object.assign(copy.style, { position: 'absolute', margin: '0', left: `${was.x}px`, top: `${was.y}px`, width: `${was.width}px`, height: `${was.height}px`, pointerEvents: 'none' });
      box.append(copy);
      const going = play(copy, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: way === 'rise' ? 'none' : away }], 'effect-fast');
      if (going) going.finished.finally(() => copy.remove()).catch(() => {}); else copy.remove();
    }
  });
}

/**
 * For a page that stays, but whose content is about to be another week or month. Draw one of these inside it, with a key for what it shows.
 * As the key changes it keeps a copy of how the page looked. Slide then sends that copy out as the new content comes in, as one strip, with no fade.
 */
export function Before({ of, keep }: { of: RefObject<HTMLElement | null>; keep: RefObject<HTMLElement | undefined> }) {
  useLayoutEffect(() => () => { if (of.current?.isConnected) keep.current = ghostOf(of.current); }, [of, keep]);
  return null;
}
export function slide(el: HTMLElement, old: HTMLElement | undefined, way: 1 | -1) {
  if (!moves(el)) { play(el, [{ opacity: 0 }, { opacity: 1 }], 'effect'); return; }
  play(el, [{ transform: `translateX(${way * 100}%)` }, { transform: 'none' }]);
  if (!old || !el.animate) return;
  Object.assign(old.style, { position: 'absolute', inset: '0 0 auto', pointerEvents: 'none' });
  el.parentElement!.append(old);
  const run = play(old, [{ transform: 'none' }, { transform: `translateX(${way * -100}%)` }]);
  // It stays out of sight until it is taken away.
  run?.effect?.updateTiming({ fill: 'forwards' });
  if (run) run.finished.finally(() => old.remove()).catch(() => {}); else old.remove();
}

let address = typeof location === 'undefined' ? '' : location.href;
let since = typeof performance === 'undefined' ? 0 : performance.now();
/** Whether something has come while people were on the page. What was there when the page opened should not perform. */
function late(): boolean {
  if (location.href !== address) { address = location.href; since = performance.now(); }
  return performance.now() - since > 500;
}
/** Opens to its full height, and the page makes room for it, if it comes while people are here. */
export function useArrive(ref: RefObject<HTMLElement | null>) {
  const [came, setCame] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current!;
    if (!late()) return;
    setCame(true);
    play(el, [{ height: '0px', opacity: 0, overflow: 'clip' }, { height: `${el.offsetHeight}px`, opacity: 1, overflow: 'clip' }]);
  }, [ref]);
  return came;
}

/** An address after # that starts with a slash is a page too. */
const pageNow = () => location.pathname + (location.hash.startsWith('#/') ? location.hash : '');
let page = typeof location === 'undefined' ? '' : pageNow();
/** Puts focus on the title of a page people have just moved to, so a screen reader says where they are. Not on the first page of a visit. */
export function useLanding(ref: RefObject<HTMLElement | null>, title: string, always = false) {
  useLayoutEffect(() => {
    const moved = pageNow() !== page;
    page = pageNow();
    if (moved || always) ref.current?.focus({ preventScroll: true });
  }, [ref, title, always]);
}
