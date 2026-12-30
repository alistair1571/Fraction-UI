'use client';
import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as Pointer } from 'react';
import { faded } from '../shared/faded';
import { useMoved } from '../shared/motion.web';
import { Above } from '../shared/provider.web';
import { pileFor, stay, wordsOf, type Dismiss, type One, type Pile, type ToastProps } from './toast.props';
import './toast.css';

/** Returns a function: toast({ message: 'Link copied' }). One that can be undone stays behind the next. It returns a function that closes it early. */
export function useToast(): (toast: ToastProps) => Dismiss {
  const above = useContext(Above);
  return useCallback((toast) => {
    if (!above) { console.error('Put DesignSystem around the app to use useToast.'); return () => {}; }
    const { show, offset } = above;
    return pileFor(show, (list, pile) => show(list.length ? <Toasts list={list} pile={pile} offset={offset} /> : null)).add(toast);
  }, [above]);
}

function Toasts({ list, pile, offset }: { list: readonly One[]; pile: Pile; offset: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const before = useRef<HTMLElement>(null);
  const [held, setHeld] = useState({ pointer: false, focus: false, away: false, pressed: false });
  const [said, setSaid] = useState('');
  const hold = (what: Partial<typeof held>) => setHeld((was) => ({ ...was, ...what }));
  const up = list.filter((x) => !x.leaving);
  const front = up[0];
  const open = up.length > 1 && (held.pointer || held.focus || held.pressed);
  const waiting = held.pointer || held.focus || held.away || held.pressed;

  useLayoutEffect(() => { ref.current!.showPopover?.(); }, []);
  // Where each one stands: a step behind the one in front, or spread above it.
  useLayoutEffect(() => {
    const step = parseFloat(getComputedStyle(ref.current!).getPropertyValue('--ds-step')) || 8;
    const tall = (id: number) => ref.current!.querySelector<HTMLElement>(`[data-id="${id}"]`)?.offsetHeight ?? 0;
    let high = 0;
    up.forEach((x, n) => {
      const el = ref.current!.querySelector<HTMLElement>(`[data-id="${x.id}"]`)!;
      el.style.setProperty('--ds-up', `${open ? high : n ? Math.max(0, tall(front!.id) - tall(x.id)) + n * step : 0}px`);
      high += tall(x.id) + step;
    });
    ref.current!.style.setProperty('--ds-high', `${open ? high - step : tall(front?.id ?? 0)}px`);
  });
  // A screen reader hears words that arrive in a place it already knows. They go again so they are not read twice.
  const words = front ? wordsOf(front) : '';
  useEffect(() => {
    if (!front) return;
    const timers = [setTimeout(() => setSaid(front.label ? `${words}. ${front.label} is available, press F6` : words), 50), setTimeout(() => setSaid(''), 1500)];
    return () => timers.forEach(clearTimeout);
  }, [front?.id, front?.beat]);
  // Focus is never left on something that goes.
  const away = (id: number) => {
    const el = ref.current?.querySelector(`[data-id="${id}"]`);
    if (el?.contains(document.activeElement)) (ref.current!.querySelector<HTMLElement>(`.ds-toast:not([data-leaving], [data-id="${id}"]) button`) ?? before.current)?.focus();
  };
  const leave = (id: number) => { away(id); pile.leave(id); };
  const latest = useRef(leave);
  latest.current = leave;
  useEffect(() => {
    const seen = () => hold({ away: document.hidden });
    const reach = (e: KeyboardEvent) => {
      if (e.key !== 'F6' || ref.current!.contains(document.activeElement)) return;
      e.preventDefault();
      (ref.current!.querySelector<HTMLElement>('.ds-toast:not([data-leaving]) button') ?? ref.current!).focus();
    };
    const outside = (e: PointerEvent) => { if (!ref.current!.contains(e.target as Node)) hold({ pressed: false }); };
    const fit = () => { const v = window.visualViewport; ref.current?.style.setProperty('--ds-keyboard', `${v ? Math.max(0, innerHeight - v.height - v.offsetTop) : 0}px`); };
    fit();
    document.addEventListener('visibilitychange', seen);
    document.addEventListener('keydown', reach);
    document.addEventListener('pointerdown', outside);
    window.visualViewport?.addEventListener('resize', fit);
    return () => { document.removeEventListener('visibilitychange', seen); document.removeEventListener('keydown', reach); document.removeEventListener('pointerdown', outside); window.visualViewport?.removeEventListener('resize', fit); };
  }, []);

  return (
    <div
      ref={ref}
      className="ds-toast-place"
      popover="manual"
      data-open={open || undefined}
      data-leaving={!front || undefined}
      role="region"
      aria-label="Message"
      tabIndex={-1}
      style={{ '--ds-offset': `${offset}px` } as CSSProperties}
      // A finger that lifts leaves too, so on a touch screen a press opens them.
      onPointerEnter={(e) => { if (e.pointerType !== 'touch') hold({ pointer: true }); }}
      onPointerLeave={() => hold({ pointer: false })}
      onClick={(e) => { if (up.length > 1 && !(e.target as Element).closest('button')) hold({ pressed: true }); }}
      onFocus={(e) => { if (e.relatedTarget instanceof HTMLElement && !e.currentTarget.contains(e.relatedTarget)) before.current = e.relatedTarget; hold({ focus: true }); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) hold({ focus: false }); }}
      onKeyDown={(e) => { if (e.key !== 'Escape') return; e.stopPropagation(); const on = (document.activeElement as HTMLElement).closest<HTMLElement>('.ds-toast')?.dataset.id; if (on || front) leave(on ? Number(on) : front!.id); }}
    >
      {list.map((x) => <Toast key={x.id} one={x} n={up.indexOf(x)} open={open} waiting={waiting} pile={pile} onUndo={() => { away(x.id); pile.undo(x.id); }} onLeave={() => latest.current(x.id)} />)}
      <span className="ds-hidden" role="status">{said}</span>
    </div>
  );
}

function Toast({ one, n, open, waiting, pile, onUndo, onLeave }: { one: One; n: number; open: boolean; waiting: boolean; pile: Pile; onUndo: () => void; onLeave: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number }>(undefined);
  const { id, label, beat, leaving } = one;
  const moved = useMoved(beat);
  useEffect(() => (leaving ? faded([ref.current], () => pile.gone(id)) : undefined), [leaving, pile, id]);
  useEffect(() => {
    if (waiting || leaving) return;
    const timer = setTimeout(onLeave, label ? stay.action : stay.words);
    return () => clearTimeout(timer);
  }, [waiting, leaving, label, beat]);
  // On a phone it can be pushed away to the side.
  const drag = (e: Pointer<HTMLDivElement>) => {
    if (!start.current) return;
    const by = e.clientX - start.current.x;
    if (Math.abs(by) > 6) { e.currentTarget.setPointerCapture?.(e.pointerId); e.currentTarget.dataset.dragged = ''; }
    if (e.currentTarget.dataset.dragged !== undefined) e.currentTarget.style.setProperty('--ds-by', `${by}px`);
  };
  const drop = (e: Pointer<HTMLDivElement>) => {
    const el = e.currentTarget;
    const by = start.current ? e.clientX - start.current.x : 0;
    start.current = undefined;
    if (el.dataset.dragged === undefined) return;
    delete el.dataset.dragged;
    if (Math.abs(by) > 80) { el.dataset.pushed = by > 0 ? 'right' : 'left'; onLeave(); } else el.style.setProperty('--ds-by', '0px');
  };
  return (
    <div ref={ref} className="ds-toast" data-id={id} data-n={n} data-leaving={leaving || undefined} data-behind={(n > 0 && !open) || undefined} inert={leaving || (n > 0 && !open)} style={{ '--ds-n': Math.max(0, n) } as CSSProperties} onPointerDown={(e) => { if (e.pointerType === 'touch') start.current = { x: e.clientX, y: e.clientY }; }} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop}>
      <span key={`${beat}`} className="ds-toast-words" data-moved={moved || undefined}>{wordsOf(one)}</span>
      {label && <button className="ds-toast-action" type="button" onClick={onUndo}>{label}</button>}
    </div>
  );
}
