'use client';
import { useEffect, useLayoutEffect, useRef, type HTMLAttributes, type RefObject } from 'react';
import { leaveBehind, useGrow } from './motion.web';
import './popup.css';

/** Where a right-click happened. */
export interface Point { x: number; y: number }

/**
 * A panel tied to a control: under it on wide screens, or above when there is no room. On phones it comes from the bottom.
 * It opens in the browser's top layer, so a card that clips its content does not cut it off.
 */
export function Popup({ anchor, at: point, onClose, align = 'start', over, children, ...panel }: { anchor: RefObject<HTMLElement | null>; at?: Point | undefined; onClose: () => void; align?: 'start' | 'end'; /** On a wide screen the panel lies over its control, and grows out of it. The control's height is its first line. */ over?: boolean } & HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  const inside = useRef<HTMLDivElement>(null);
  // A list that narrows takes the panel with it.
  useGrow(inside);
  const x = point?.x;
  const y = point?.y;
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });

  useLayoutEffect(() => {
    const el = ref.current!;
    el.showPopover?.();
    let full = 0;
    const place = () => {
      if (!anchor.current) return;
      const at = x === undefined || y === undefined ? anchor.current.getBoundingClientRect() : new DOMRect(x, y, 0, 0);
      const box = el.firstElementChild as HTMLElement;
      el.style.setProperty('--ds-room', '100vh');
      const above = at.top;
      const below = innerHeight - at.bottom;
      const inside = over ? at.height : 0;
      // While it is still growing its height says nothing about how tall it will be.
      const tall = over && full && box.getAnimations?.().length ? full : box.offsetHeight;
      const up = tall - inside + at.height / 2 > below && above > below;
      el.dataset.side = up ? 'top' : 'bottom';
      el.style.setProperty('--ds-from', align === 'end' && x === undefined ? 'right' : 'left');
      const set = (name: string, px: number) => el.style.setProperty(name, `${px}px`);
      set('--ds-width', at.width);
      set('--ds-y', up ? innerHeight - at.top - inside : at.bottom - inside);
      set('--ds-room', Math.max(0, (up ? above : below) + inside - at.height / 2));
      if (over && el.dataset.over === undefined) { set('--ds-tall', at.height); full = box.offsetHeight; set('--ds-full', full); el.dataset.over = ''; }
      set('--ds-x', Math.max(0, Math.min(align === 'end' && x === undefined ? at.right - box.offsetWidth : at.left, document.documentElement.clientWidth - box.offsetWidth)));
      const view = window.visualViewport;
      set('--ds-keyboard', view ? Math.max(0, innerHeight - view.height - view.offsetTop) : 0);
    };
    place();
    const outside = (e: PointerEvent) => { const to = e.target as Node; if (!el.contains(to) && !anchor.current?.contains(to)) close.current(); };
    document.addEventListener('pointerdown', outside);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    window.visualViewport?.addEventListener('resize', place);
    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
      window.visualViewport?.removeEventListener('resize', place);
    };
  }, [anchor, align, over, x, y]);
  useLayoutEffect(() => { const el = ref.current!; return () => leaveBehind(el); }, []);

  return (
    // The space around the panel, which on a phone is the rest of the screen, closes it.
    <div ref={ref} className="ds-popup" popover="manual" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div {...panel} ref={inside} className={`ds-popup-panel ${panel.className ?? ''}`}>{children}</div>
    </div>
  );
}
