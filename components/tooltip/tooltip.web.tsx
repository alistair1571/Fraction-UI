'use client';
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { leaveBehind } from '../shared/motion.web';
import { Tipped, Untipped } from '../shared/tipped';
import './tooltip.css';
import type { TooltipProps } from './tooltip.props';

/** When one was last on screen. The next in the same toolbar then shows with no wait. */
let last = 0;

export function Tooltip({ label, children, shortcut, side = 'top' }: TooltipProps) {
  const around = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const plain = useContext(Untipped);
  const [wanted, setOpen] = useState(false);
  const open = wanted && !plain;
  const show = (wait: number) => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(true), Date.now() - last < 300 ? 0 : wait); };
  // A moment's grace, so the pointer can cross from the control to the words.
  const hide = (wait = 0) => { clearTimeout(timer.current); if (wait) timer.current = setTimeout(() => setOpen(false), wait); else setOpen(false); };
  useEffect(() => () => clearTimeout(timer.current), []);

  useLayoutEffect(() => {
    if (!open) return;
    const el = tip.current!;
    const place = () => {
      const at = around.current!.firstElementChild!.getBoundingClientRect();
      const up = side === 'top' ? at.top > el.offsetHeight : innerHeight - at.bottom < el.offsetHeight;
      el.dataset.side = up ? 'top' : 'bottom';
      el.style.setProperty('--ds-x', `${Math.max(0, Math.min(at.left + at.width / 2 - el.offsetWidth / 2, document.documentElement.clientWidth - el.offsetWidth))}px`);
      el.style.setProperty('--ds-y', `${up ? at.top - el.offsetHeight : at.bottom}px`);
    };
    el.showPopover?.();
    place();
    const away = (e: Event) => { if (!(e instanceof KeyboardEvent) || e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', away);
    window.addEventListener('scroll', away, true);
    window.addEventListener('resize', away);
    return () => { last = Date.now(); leaveBehind(el); document.removeEventListener('keydown', away); window.removeEventListener('scroll', away, true); window.removeEventListener('resize', away); };
  }, [open, side]);

  return (
    <span
      ref={around}
      className="ds-tooltip-around"
      onPointerEnter={(e) => { if (e.pointerType !== 'touch') show(500); }}
      onPointerLeave={() => hide(100)}
      onPointerDown={() => hide()}
      onFocus={(e) => { if (e.target.matches(':focus-visible')) show(0); }}
      onBlur={() => hide()}
    >
      <Tipped.Provider value>{children}</Tipped.Provider>
      {/* The control has its own label, so this is only for people who can see it. */}
      {open && <span ref={tip} className="ds-tooltip" popover="manual" aria-hidden="true"><span className="ds-tooltip-words">{label}{shortcut && <span className="ds-tooltip-keys">{shortcut}</span>}</span></span>}
    </span>
  );
}
