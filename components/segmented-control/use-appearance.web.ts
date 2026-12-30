'use client';
import { useSyncExternalStore } from 'react';
import { moves, timing } from '../shared/motion.web';

export type Appearance = 'auto' | 'light' | 'dark';
/** Where it is remembered. The script in the head of the page reads it too, before the first draw. */
const key = 'ds-appearance';
const listeners = new Set<() => void>();
const known = (x: string | null | undefined): Appearance => (x === 'light' || x === 'dark' ? x : 'auto');

function read(): Appearance {
  try { return known(localStorage.getItem(key)); } catch { return known(document.documentElement.dataset.mode); }
}
const draw = (to: Appearance) => { const { dataset } = document.documentElement; if (to === 'auto') delete dataset.mode; else dataset.mode = to; };
const tell = () => listeners.forEach((f) => f());

function subscribe(f: () => void) {
  if (!listeners.size) window.addEventListener('storage', other);
  listeners.add(f);
  return () => { listeners.delete(f); if (!listeners.size) window.removeEventListener('storage', other); };
}
/** Another tab changed it. */
function other(e: StorageEvent) { if (e.key === key) { draw(known(e.newValue)); tell(); } }

function set(to: Appearance) {
  try { if (to === 'auto') localStorage.removeItem(key); else localStorage.setItem(key, to); } catch { /* Private windows may refuse. It then lasts as long as the page. */ }
  const root = document.documentElement;
  const change = () => { draw(to); tell(); };
  // From the control that was pressed. The label has the size, and the input inside it has the focus.
  const from = (document.activeElement?.closest('label, button') ?? document.activeElement)?.getBoundingClientRect();
  if (!('startViewTransition' in document)) { change(); return; }
  // The browser's own transition is a short fade, which is what people who asked for less motion get.
  if (!moves(root)) { document.startViewTransition(change); return; }
  const x = from?.width ? from.left + from.width / 2 : innerWidth / 2;
  const y = from?.width ? from.top + from.height / 2 : 0;
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.dataset.spreading = '';
  const move = document.startViewTransition(change);
  move.ready.then(() => { root.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }], { duration: timing(root, 'move-slow').ms, easing: timing(root, 'move-slow').curve, pseudoElement: '::view-transition-new(root)' }); }).catch(() => {});
  void move.finished.finally(() => { delete root.dataset.spreading; });
}

/** Auto, light or dark for the whole page. Remembered on this device, and the same in every tab. */
export function useAppearance(): [Appearance, (to: string) => void] {
  return [useSyncExternalStore(subscribe, read, () => 'auto'), (to) => set(known(to))];
}
