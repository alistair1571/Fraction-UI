import { useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import type { Line } from './branches';

/** The keys every tree shares. One line can be reached with Tab, and the arrows go from there. */
export function useTree<T>(box: RefObject<HTMLElement | null>, { lines, textOf, set, press, start }: { lines: Line<T>[]; textOf: (x: Line<T>) => string; set: (id: string, open: boolean) => void; press: (x: Line<T>) => void; /** The line Tab goes to first. */ start?: string | undefined }) {
  const [at, setAt] = useState<string>();
  const typed = useRef({ text: '', time: 0 });
  const here = lines.some((x) => x.id === at) ? at : lines.some((x) => x.id === start) ? start : lines[0]?.id;
  const go = (line: Line<T> | undefined) => {
    if (!line) return;
    setAt(line.id);
    // One far away may not be drawn yet.
    const find = () => [...(box.current?.querySelectorAll<HTMLElement>('[role=treeitem]') ?? [])].find((x) => x.dataset.line === line.id);
    const el = find();
    if (el) el.focus(); else requestAnimationFrame(() => requestAnimationFrame(() => find()?.focus()));
    return line;
  };
  const keys = (e: KeyboardEvent<HTMLElement>, far?: (index: number) => void) => {
    if ((e.target as Element).getAttribute('role') !== 'treeitem' || e.metaKey || e.ctrlKey || e.altKey) return;
    const i = lines.findIndex((x) => x.id === here);
    const on = lines[i];
    if (!on) return;
    const to = (n: number) => { e.preventDefault(); if (lines[n]) { far?.(n); go(lines[n]); } };
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const key = rtl ? { ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft' }[e.key] ?? e.key : e.key;
    if (key === 'ArrowDown') to(i + 1);
    else if (key === 'ArrowUp') to(i - 1);
    else if (key === 'Home') to(0);
    else if (key === 'End') to(lines.length - 1);
    else if (key === 'ArrowRight') { e.preventDefault(); if (on.open === false) set(on.id, true); else if (on.open && lines[i + 1]?.parent === on.id) to(i + 1); }
    else if (key === 'ArrowLeft') { e.preventDefault(); if (on.open) set(on.id, false); else if (on.parent) to(lines.findIndex((x) => x.id === on.parent)); }
    else if (key === 'Enter' || key === ' ') { e.preventDefault(); press(on); }
    else if (key.length === 1) {
      const text = (e.timeStamp - typed.current.time < 700 ? typed.current.text : '') + key.toLowerCase();
      typed.current = { text, time: e.timeStamp };
      const from = text.length > 1 ? i : i + 1;
      const n = lines.map((_, k) => (from + k) % lines.length).find((k) => textOf(lines[k]!).toLowerCase().startsWith(text));
      if (n !== undefined) to(n);
    }
  };
  const row = (x: Line<T>) => ({ role: 'treeitem', 'data-line': x.id, 'aria-level': x.level + 1, 'aria-posinset': x.pos, 'aria-setsize': x.of, 'aria-expanded': x.open, tabIndex: x.id === here ? 0 : -1, onFocus: () => setAt(x.id) }) as const;
  return { here, go, keys, row };
}
