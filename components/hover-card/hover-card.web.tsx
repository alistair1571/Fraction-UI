'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { leaveBehind } from '../shared/motion.web';
import './hover-card.css';
import type { HoverCardProps } from './hover-card.props';

export function HoverCard({ children, preview, onOpen }: HoverCardProps) {
  const around = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [open, setOpen] = useState(false);
  const show = () => { clearTimeout(timer.current); if (!open) timer.current = setTimeout(() => { onOpen?.(); setOpen(true); }, 500); };
  // Long enough to cross from the link to the card.
  const hide = (wait = 0) => { clearTimeout(timer.current); if (wait) timer.current = setTimeout(() => setOpen(false), wait); else setOpen(false); };
  useEffect(() => () => clearTimeout(timer.current), []);

  useLayoutEffect(() => {
    if (!open) return;
    const el = card.current!;
    const place = () => {
      // A link that wraps has a box for each line. The card belongs to the first.
      const link = around.current!.firstElementChild!;
      const at = link.getClientRects()[0] ?? link.getBoundingClientRect();
      const up = innerHeight - at.bottom < el.offsetHeight && at.top > el.offsetHeight;
      el.dataset.side = up ? 'top' : 'bottom';
      el.style.setProperty('--ds-x', `${Math.max(0, Math.min(at.left, document.documentElement.clientWidth - el.offsetWidth))}px`);
      el.style.setProperty('--ds-y', `${up ? at.top - el.offsetHeight : at.bottom}px`);
    };
    el.showPopover?.();
    place();
    const away = (e: Event) => { if (!(e instanceof KeyboardEvent) || e.key === 'Escape') setOpen(false); };
    // What it shows may arrive later and be taller.
    const watch = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(place);
    watch?.observe(el);
    document.addEventListener('keydown', away);
    window.addEventListener('scroll', away, true);
    window.addEventListener('resize', away);
    return () => { leaveBehind(el); watch?.disconnect(); document.removeEventListener('keydown', away); window.removeEventListener('scroll', away, true); window.removeEventListener('resize', away); };
  }, [open]);

  return (
    <span
      ref={around}
      className="ds-hover-around"
      onPointerEnter={(e) => { if (e.pointerType !== 'touch') show(); }}
      onPointerLeave={() => hide(200)}
      onFocus={(e) => { if (e.target.matches(':focus-visible')) show(); }}
      onBlur={() => hide()}
    >
      {children}
      {/* Drawn at the end of the page, because a sentence cannot hold a card. The link leads to the same facts, so it is only for people who can see it. */}
      {open && createPortal(<div ref={card} className="ds-hover-card" popover="manual" aria-hidden="true"><div className="ds-hover-card-panel">{preview}</div></div>, around.current!.closest('dialog') ?? document.body)}
    </span>
  );
}
