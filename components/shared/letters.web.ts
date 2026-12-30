import { useLayoutEffect, useRef, type RefObject } from 'react';
import { moves, play, timing } from './motion.web';
import { pairsOf, rolls, useTrail, wayOf } from './same-letters';
import './letters.css';

interface Spot { c: string; x: number; y: number; w: number; h: number }
const ending = new WeakMap<Element, () => void>();
const mark = (className: string, words = '') => Object.assign(document.createElement('span'), { className, textContent: words });

/** React owns these pieces of text. They are read, or borrowed for a moment, and never replaced. */
function textsIn(el: Element): Text[] {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const out: Text[] = [];
  while (walk.nextNode()) out.push(walk.currentNode as Text);
  return out;
}
/** Runs something as if other words stood there. */
function asIf<T>(el: Element, words: string, look: () => T): T {
  const texts = textsIn(el);
  const now = texts.map((x) => x.data);
  texts.forEach((x, i) => { x.data = i ? '' : words; });
  const seen = look();
  texts.forEach((x, i) => { x.data = now[i]!; });
  return seen;
}
function spots(el: Element): Spot[] {
  const box = el.getBoundingClientRect();
  const range = document.createRange();
  return textsIn(el).flatMap((node) => {
    let at = 0;
    return [...node.data].map((c) => {
      range.setStart(node, at);
      range.setEnd(node, at += c.length);
      const r = range.getBoundingClientRect();
      return { c, x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
    });
  });
}
const oneLine = (list: Spot[]) => list.every((s) => !s.w || Math.abs(s.y - list[0]!.y) < 2);

/** Draws a layer over the words, hides them, and gives them back when everything in it has come to rest. */
function over(el: HTMLElement, ms: number): HTMLElement {
  const layer = mark('ds-words-layer');
  layer.setAttribute('aria-hidden', 'true');
  el.style.setProperty('--ds-words-ink', getComputedStyle(el).color);
  el.append(layer);
  el.dataset.changing = '';
  const done = () => { clearTimeout(timer); ending.delete(el); layer.remove(); delete el.dataset.changing; el.style.removeProperty('--ds-words-ink'); };
  const timer = setTimeout(done, ms);
  ending.set(el, done);
  return layer;
}
const put = (el: HTMLElement, s: Pick<Spot, 'x' | 'y' | 'h'>) => { el.style.cssText = `left:${s.x}px;top:${s.y}px;height:${s.h}px;line-height:${s.h}px`; };
/** Clears what was still moving. True when there was something. */
const caught = (el: Element) => { const end = ending.get(el); end?.(); return !!end; };
const cannot = (el: Element) => !el.animate || matchMedia('(forced-colors: active)').matches;

/** What is the same stays or slides over. The rest rolls to its new value. */
export function roll(el: HTMLElement, from: string, to: string, back: 1 | -1, any = false) {
  // Changing faster than it can be read: straight to the last one.
  if (caught(el) || cannot(el)) return;
  if (!any && !rolls(from, to)) return;
  if (!moves(el)) { play(el, [{ opacity: 0 }, { opacity: 1 }], 'effect'); return; }
  const now = spots(el);
  const was = asIf(el, from, () => spots(el));
  if (!now.length || !was.length || !oneLine(now) || !oneLine(was)) return;
  const way = wayOf(from, to, back);
  const pairs = pairsOf(from, to);
  const time = timing(el, 'move-fast');
  const layer = over(el, time.ms + 120);
  const fresh = pairs.filter((x) => x < 0).length;
  let nth = 0;
  now.forEach((s, i) => {
    const one = mark('ds-words-one', s.c);
    put(one, s);
    layer.append(one);
    const old = was[pairs[i]!];
    if (old) { if (Math.abs(old.x - s.x) > 0.2) play(one, [{ transform: `translateX(${old.x - s.x}px)` }, { transform: 'none' }], 'move-fast'); return; }
    one.animate([{ transform: `translateY(${70 * way}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: time.ms, easing: time.curve, delay: (100 * nth++) / Math.max(1, fresh), fill: 'backwards' });
  });
  was.forEach((s, i) => {
    if (pairs.includes(i)) return;
    const one = mark('ds-words-one', s.c);
    put(one, s);
    layer.append(one);
    const go = play(one, [{ transform: 'none', opacity: 1 }, { transform: `translateY(${-60 * way}%)`, opacity: 0 }], 'effect-fast');
    go?.effect?.updateTiming({ fill: 'forwards' });
  });
}

/** The old words fade. Each line of the new ones rises from behind its own baseline, or comes down on the way back. */
export function lift(el: HTMLElement, from: string, way: 1 | -1) {
  caught(el);
  if (cannot(el)) return;
  if (!moves(el)) { play(el, [{ opacity: 0 }, { opacity: 1 }], 'effect'); return; }
  const lines: (Spot & { words: string })[] = [];
  for (const s of spots(el)) {
    const line = lines[lines.length - 1];
    if (!s.w && !line) continue;
    if (!line || (s.w && s.y - line.y > s.h / 2)) lines.push({ ...s, words: s.c });
    else line.words += s.c;
  }
  if (!lines.length) return;
  const time = timing(el, 'move-fast');
  const step = parseFloat(getComputedStyle(el).getPropertyValue('--motion-step')) || 40;
  const layer = over(el, 100 + time.ms + step * lines.length);
  const old = mark('ds-words-old', from);
  layer.append(old);
  const go = play(old, [{ opacity: 1 }, { opacity: 0 }], 'effect-fast');
  go?.effect?.updateTiming({ fill: 'forwards' });
  lines.forEach((s, i) => {
    const line = mark('ds-words-line');
    const words = mark('', s.words.trimEnd());
    put(line, s);
    line.append(words);
    layer.append(line);
    words.animate([{ transform: `translateY(${105 * way}%)` }, { transform: 'none' }], { duration: time.ms, easing: time.curve, delay: 100 + step * (way > 0 ? i : lines.length - 1 - i), fill: 'backwards' });
  });
}

/** Moves the words of an element as they change. Nothing happens the first time, or without how. any lets longer words roll. */
export function useWords(ref: RefObject<HTMLElement | null>, words: string | undefined, how: 'roll' | 'lines' | undefined, any?: boolean) {
  const last = useRef(words);
  const step = useTrail();
  useLayoutEffect(() => {
    const was = last.current;
    last.current = words;
    if (!how || !ref.current || was === words || !was || !words) return;
    const way = step(was, words);
    if (how === 'roll') roll(ref.current, was, words, way, any); else lift(ref.current, was, way);
    // step only remembers. It is not a reason to run again.
  }, [words]);
  useLayoutEffect(() => { const el = ref.current; return () => { if (el) ending.get(el)?.(); }; }, [ref]);
}

/** The next words on a button. The old ones leave, the next follow them in, and the edge moves to fit. box is the button and words what is written on it. */
export function useNextWords(box: RefObject<HTMLElement | null>, words: RefObject<HTMLElement | null>, label: string) {
  const last = useRef(label);
  const step = useTrail();
  useLayoutEffect(() => {
    const was = last.current;
    last.current = label;
    const el = words.current, edge = box.current;
    if (was === label || !el || !edge) return;
    const way = step(was, label);
    // Under a progress mark nobody sees the words, so there is nothing to move.
    if (!el.animate || edge.dataset.cover !== undefined) return;
    if (!moves(el)) { play(el, [{ opacity: 0 }, { opacity: 1 }], 'effect'); return; }
    const now = edge.offsetWidth;
    const before = asIf(el, was, () => ({ width: edge.offsetWidth, left: el.offsetLeft, top: el.offsetTop }));
    // Words that end on one line stay on it while the edge is still too narrow for them.
    const whiteSpace = el.offsetHeight < 1.5 * (parseFloat(getComputedStyle(el).lineHeight) || Infinity) ? 'nowrap' : 'normal';
    if (before.width !== now) play(edge, [{ width: `${before.width}px`, overflow: 'clip', whiteSpace }, { width: `${now}px`, overflow: 'clip', whiteSpace }], 'move-fast');
    const old = mark('ds-button-old', was);
    old.setAttribute('aria-hidden', 'true');
    old.style.cssText = `position:absolute;white-space:nowrap;left:50%;top:50%`;
    edge.append(old);
    // Out of the way before the next arrives, so the two are never read as one.
    old.animate([{ transform: 'translate(-50%, -50%)', opacity: 1 }, { transform: `translate(-50%, ${-50 - 110 * way}%)`, opacity: 0 }], { duration: 110, easing: timing(el, 'leave').curve, fill: 'forwards' });
    setTimeout(() => old.remove(), 120);
    const time = timing(el, 'move-fast');
    el.animate([{ transform: `translateY(${110 * way}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: time.ms, easing: time.curve, delay: 90, fill: 'backwards' });
  }, [label]);
}
