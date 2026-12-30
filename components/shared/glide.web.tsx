import { useLayoutEffect, useRef } from 'react';
import './glide.css';

/**
 * One mark that travels to whichever element matches, inside the box it is put in. The box needs position: relative.
 * It appears in place the first time, and glides after that.
 */
export function Glide({ on, look = 'fill', item }: { on: string; look?: 'fill' | 'ring' | 'chosen'; /** Inside a ul, which may only hold li. */ item?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const place = useRef((_still?: boolean) => {});
  const at = useRef<{ to?: HTMLElement; put?: string; watch?: ResizeObserver }>({});
  // still: what it marks changed size by itself, as when the font arrives. It follows at once, as nobody chose anything.
  place.current = (still) => {
    const el = ref.current;
    const box = el?.parentElement;
    if (!el || !box) return;
    const to = box.querySelector<HTMLElement>(on);
    if (!to) { delete el.dataset.here; return; }
    let x = 0, y = 0;
    for (let up: HTMLElement | null = to; up && up !== box; up = up.offsetParent as HTMLElement | null) { x += up.offsetLeft; y += up.offsetTop; }
    const now = at.current, put = [x, y, to.offsetWidth, to.offsetHeight].join();
    if (now.to !== to) { if (now.to) now.watch?.unobserve(now.to); now.to = to; now.watch?.observe(to); }
    if (now.put === put && el.dataset.here !== undefined) return;
    now.put = put;
    const first = still || el.dataset.here === undefined;
    if (first) el.style.transition = 'none';
    el.style.transform = `translate(${x}px, ${y}px)`;
    el.style.width = `${to.offsetWidth}px`;
    el.style.height = `${to.offsetHeight}px`;
    // Reading a size makes the browser take the place in before the transition is given back.
    if (first) { void el.offsetWidth; el.style.transition = ''; el.dataset.here = ''; }
  };
  useLayoutEffect(() => place.current());
  useLayoutEffect(() => {
    const box = ref.current!.parentElement!;
    const again = () => place.current();
    // Focus moves without React knowing, as in a menu.
    box.addEventListener('focusin', again);
    box.addEventListener('focusout', again);
    const settle = () => place.current(true);
    const watch = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(settle);
    watch?.observe(box);
    if (at.current.to) watch?.observe(at.current.to);
    at.current.watch = watch;
    let gone = false;
    void document.fonts?.ready.then(() => { if (!gone) settle(); });
    return () => { gone = true; box.removeEventListener('focusin', again); box.removeEventListener('focusout', again); watch?.disconnect(); };
  }, []);
  const mark = { ref: ref as never, className: 'ds-glide', 'data-look': look, 'aria-hidden': true } as const;
  return item ? <li {...mark} role="presentation" /> : <span {...mark} />;
}
