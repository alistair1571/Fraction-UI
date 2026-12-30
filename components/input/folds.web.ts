import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { play } from '../shared/motion.web';
import type { InputProps } from './input.props';

/** When a search is open, and where it opens to. On a phone it takes the row it is in, and what was there waits out of sight. */
export function useFolds(around: RefObject<HTMLDivElement | null>, { value, disabled }: InputProps) {
  const [open, setOpen] = useState(value !== '');
  const [covers, setCovers] = useState(false);
  const back = useRef(false);
  const first = useRef(true);
  // Something in it keeps it open, so people see that the list is filtered.
  if (value !== '' && !open) setOpen(true);
  const show = useCallback(() => {
    if (open) { around.current?.querySelector('input')?.focus(); return; }
    setCovers(innerWidth < 600);
    setOpen(true);
  }, [open, around]);
  const hide = (focus: boolean) => { back.current = focus; setOpen(false); setCovers(false); };

  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = around.current!;
    if (open) el.querySelector('input')?.focus({ preventScroll: true });
    else if (back.current) { back.current = false; el.querySelector<HTMLElement>('.ds-input-fold')?.focus({ preventScroll: true }); }
  }, [open, around]);

  // The row is the first thing around it that is wide enough to type in.
  useLayoutEffect(() => {
    if (!covers) return;
    const el = around.current!;
    const hidden: HTMLElement[] = [];
    let row: HTMLElement = el;
    while (row.parentElement && row.offsetWidth < innerWidth * 0.6) {
      for (const x of row.parentElement.children) if (x !== row && x instanceof HTMLElement) hidden.push(x);
      row = row.parentElement;
    }
    const own = el.getBoundingClientRect(), all = row.getBoundingClientRect(), look = getComputedStyle(row);
    const left = all.left + parseFloat(look.paddingLeft || '0'), right = all.right - parseFloat(look.paddingRight || '0');
    el.style.setProperty('--ds-left', `${left - own.left}px`);
    el.style.setProperty('--ds-room', `${right - left}px`);
    hidden.forEach((x) => { x.dataset.covered = ''; });
    const field = el.querySelector('.ds-input')!;
    const width = (field as HTMLElement).offsetWidth;
    play(field, [{ marginInlineStart: `${own.left - left}px`, width: `${own.width}px`, flex: 'none' }, { marginInlineStart: '0px', width: `${width}px`, flex: 'none' }], 'move');
    return () => { hidden.forEach((x) => { delete x.dataset.covered; play(x, [{ opacity: 0 }, { opacity: 1 }], 'effect'); }); el.style.removeProperty('--ds-left'); el.style.removeProperty('--ds-room'); };
  }, [covers, around]);

  // / opens it, when nothing else took the key and nobody is typing.
  useEffect(() => {
    if (disabled) return;
    const key = (e: KeyboardEvent) => {
      const to = e.target as HTMLElement;
      if (e.key !== '/' || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || to.closest?.('input, textarea, select, [contenteditable=true], [contenteditable=""]')) return;
      if (document.querySelector('.ds-fold-search') !== around.current || document.querySelector('dialog[open]')) return;
      e.preventDefault();
      show();
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [show, disabled, around]);
  return { open, show, hide, covers };
}
