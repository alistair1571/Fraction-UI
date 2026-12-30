'use client';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { faded } from './faded';
import { around, openedFrom, refocus } from './refocus';
import './modal.css';

const fields = 'input:not([type=hidden]), textarea, select, [role=combobox]';

/**
 * Covers the page until it is answered. The browser's own dialog element keeps focus inside, and puts the rest out of reach.
 * focus lists where focus may start, as selectors, first match first.
 */
export function Modal({ open, ...rest }: ModalProps & { open: boolean }) {
  const [here, setHere] = useState(open);
  if (open && !here) setHere(true);
  return here ? <Shown {...rest} leaving={!open} onGone={() => setHere(false)} /> : null;
}

interface ModalProps { /** top is a little above the middle. start is the edge that words begin at. */ side: 'center' | 'edge' | 'top' | 'start'; name: string; about?: string; locked?: boolean; focus: string[]; onClose: () => void; onEnter?: () => void; children: ReactNode }

function Shown({ side, name, about, locked, focus, onClose, onEnter, leaving, onGone, children }: ModalProps & { leaving: boolean; onGone: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const now = useRef({ onClose, onGone, locked, leaving });
  const pressed = useRef(false);
  // What it showed stays while it leaves, even if the page has already dropped it.
  const last = useRef(children);
  useLayoutEffect(() => { if (!leaving) last.current = children; });
  useLayoutEffect(() => { now.current = { onClose, onGone, locked, leaving }; });

  useLayoutEffect(() => {
    const el = ref.current!;
    let live = true;
    const opener = document.activeElement;
    const parents = around(opener);
    // The row it was opened from, to go on with the next one if that row is removed.
    const row = parents.find((p) => p.parentElement?.classList.contains('ds-list'));
    const index = row ? [...row.parentElement!.children].indexOf(row) : 0;
    openedFrom.set(el, parents);
    // One side panel over another needs no second veil.
    if (side === 'edge' && document.querySelector('dialog.ds-modal[data-side=edge][open]')) el.dataset.over = '';
    el.showModal();
    // A control that cannot be used is no place to start.
    const start = focus.map((f) => [...el.querySelectorAll<HTMLElement>(f === 'field' ? fields : f)].find((x) => !x.matches(':disabled'))).find(Boolean);
    (start ?? el).focus();
    // Some browsers close it themselves on a second Escape or a back gesture.
    const shut = () => { if (!live || el.open) return; if (now.current.locked) el.showModal(); else if (!now.current.leaving) now.current.onClose(); };
    el.addEventListener('close', shut);
    const view = window.visualViewport;
    const fit = () => el.style.setProperty('--ds-keyboard', `${view ? Math.max(0, innerHeight - view.height - view.offsetTop) : 0}px`);
    fit();
    view?.addEventListener('resize', fit);
    // Closing gives focus back to what opened it, or near where that was.
    return () => { live = false; el.removeEventListener('close', shut); view?.removeEventListener('resize', fit); el.close(); if (opener && !opener.isConnected) refocus(parents, index); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- where focus starts is decided once
  }, []);

  useEffect(() => (leaving ? faded([ref.current, ref.current!.firstElementChild], () => now.current.onGone()) : undefined), [leaving]);

  const close = () => { if (!locked && !leaving) onClose(); };
  return (
    <dialog
      ref={ref}
      className="ds-modal"
      data-side={side}
      data-leaving={leaving || undefined}
      aria-labelledby={name}
      aria-describedby={about}
      tabIndex={-1}
      onCancel={(e) => { if (e.target !== e.currentTarget) return; e.preventDefault(); close(); }}
      onKeyDown={(e) => {
        // What happens in here is not the business of anything it was drawn inside.
        e.stopPropagation();
        if (e.defaultPrevented || e.nativeEvent.isComposing) return;
        if (e.key === 'Escape') { e.preventDefault(); close(); }
        const to = e.target as HTMLElement;
        if (e.key === 'Enter' && onEnter && to instanceof HTMLInputElement && !/^(checkbox|radio|button|submit|file)$/.test(to.type) && to.role !== 'combobox') { e.preventDefault(); if (!locked && !leaving) onEnter(); }
      }}
      // Only a press that starts and ends on the veil closes it, not a drag that selects text.
      onPointerDown={(e) => { pressed.current = e.target === e.currentTarget; }}
      onClick={(e) => { e.stopPropagation(); if (e.target === e.currentTarget && pressed.current) close(); pressed.current = false; }}
    >
      {leaving ? last.current : children}
    </dialog>
  );
}
