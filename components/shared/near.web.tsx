import { useLayoutEffect, useRef, type HTMLAttributes } from 'react';
import './near.css';
import { leaveBehind } from './motion.web';

/** Where something is in the window. */
export interface Spot { x: number; top: number; bottom: number }

/**
 * A small panel at the caret or at some selected words. It never takes the focus, so people go on typing.
 * middle centres it on x and puts it above. Otherwise it opens under the caret, or above when there is no room.
 */
export function Near({ at, middle, children, ...rest }: { at: Spot; middle?: boolean } & HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useLayoutEffect(() => { const el = ref.current!; el.showPopover?.(); return () => leaveBehind(el); }, []);
  useLayoutEffect(() => {
    const el = ref.current!;
    const gap = parseFloat(getComputedStyle(el).getPropertyValue('--space-related')) || 8;
    const view = window.visualViewport;
    const low = view ? view.offsetTop + view.height : innerHeight;
    const wide = document.documentElement.clientWidth;
    const under = at.bottom + gap + el.offsetHeight < low;
    const up = middle ? at.top - gap - el.offsetHeight > 0 : !under && at.top > low - at.bottom;
    const x = Math.max(gap, Math.min(at.x - (middle ? el.offsetWidth / 2 : 0), wide - el.offsetWidth - gap));
    el.dataset.side = up ? 'top' : 'bottom';
    if (first.current) el.style.transition = 'none';
    el.style.left = `${x}px`;
    el.style.top = `${up ? at.top - gap - el.offsetHeight : at.bottom + gap}px`;
    if (first.current) { void el.offsetWidth; el.style.transition = ''; first.current = false; }
  });
  // Pressing it must not take the caret out of the words.
  return <div {...rest} ref={ref} popover="manual" className={`ds-near ${rest.className ?? ''}`} onMouseDown={(e) => { if (!(e.target as Element).closest('input')) e.preventDefault(); }}>{children}</div>;
}
