'use client';
import { useId, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { Glyph } from '../icon/icon.web';
import { Fold } from '../shared/fold.web';
import { moves, play } from '../shared/motion.web';
import { useAnchor } from '../shared/provider.web';
import './card.css';
import { leans, type CardProps, type TrayProps } from './card.props';

const opened = 'ds-card-opened';

export function Card(props: CardProps) { return props.more === undefined ? <Plain {...props} /> : <Opens {...props} />; }

/** Opens where it stands, to show the rest of the same thing. */
function Opens({ children, title, level = 2, tone = 'surface', inset = 'card', more, open: held, onOpen, grows = 'down' }: CardProps) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(false);
  const open = held ?? own;
  const now = useRef({ open, set: (_: boolean) => {} });
  const were = useRef<Map<Element, DOMRect>>(undefined);
  const set = (to: boolean) => {
    const box = ref.current?.parentElement;
    if (grows === 'over' && box && !were.current) were.current = new Map([...box.children].map((x) => [x, x.getBoundingClientRect()]));
    // In a grid one is open at a time.
    if (to && grows === 'over') box?.dispatchEvent(new CustomEvent(opened, { detail: ref.current }));
    setOwn(to);
    onOpen?.(to);
  };
  useLayoutEffect(() => { now.current = { open, set }; });
  useLayoutEffect(() => {
    const box = ref.current!.parentElement;
    if (grows !== 'over' || !box) return;
    const other = (e: Event) => { if ((e as CustomEvent).detail !== ref.current && now.current.open) now.current.set(false); };
    box.addEventListener(opened, other);
    return () => box.removeEventListener(opened, other);
  }, [grows]);
  // Everything slides from where it was. The edge of the card goes first, and what is in it follows.
  useLayoutEffect(() => {
    const before = were.current;
    were.current = undefined;
    if (!before) return;
    for (const [el, a] of before) {
      const b = el.getBoundingClientRect();
      if (!a.width || !b.width || (Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1 && Math.abs(a.width - b.width) < 1)) continue;
      const wide = Math.abs(a.width - b.width) >= 1;
      play(el, [{ transform: `translate(${a.x - b.x}px, ${a.y - b.y}px)`, ...(wide ? { width: `${a.width}px` } : {}) }, { transform: 'none', ...(wide ? { width: `${b.width}px` } : {}) }], open ? 'move' : 'move-fast');
    }
  }, [open]);
  const Heading = `h${level}` as const;
  return (
    <div ref={ref} className="ds-card" data-tone={tone} data-inset={inset} data-grows={grows} data-open={open || undefined}>
      <div className="ds-card-head"><Heading className="ds-card-title"><button className="ds-card-more" type="button" aria-expanded={open} aria-controls={id} onClick={() => set(!open)}>{title}<Glyph name="expand" /></button></Heading></div>
      <div className="ds-card-body">{children}</div>
      <Fold open={open} id={id}><div className="ds-card-rest">{more}</div></Fold>
    </div>
  );
}

function Plain({ children, title, level = 2, action, tone = 'surface', inset = 'card', href, onPress, shine = false }: CardProps) {
  const foil = useFoil(shine);
  const anchor = useAnchor(href ?? '');
  const Heading = `h${level}` as const;
  const name = href !== undefined ? <a className="ds-card-press" {...anchor}>{title}</a>
    : onPress ? <button className="ds-card-press" type="button" onClick={onPress}>{title}</button>
    : title;
  return (
    <div className="ds-card" data-tone={tone} data-inset={inset} data-pressable={href !== undefined || onPress ? true : undefined} {...foil}>
      {(title || action) && <div className="ds-card-head">{title && <Heading className="ds-card-title">{name}</Heading>}{action}</div>}
      <div className="ds-card-body">{children}</div>
    </div>
  );
}

/** It leans after a pointer, and the light on it slides the other way. */
function useFoil(on: boolean) {
  const flat = useRef<DOMRect>(undefined);
  if (!on) return {};
  const lie = (e: PointerEvent<HTMLDivElement>) => { flat.current = undefined; delete e.currentTarget.dataset.follows; for (const n of ['across', 'down', 'x', 'y']) e.currentTarget.style.removeProperty(`--ds-${n}`); };
  const lean = (e: PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if ((e.pointerType === 'touch' && !e.buttons) || !moves(el)) return;
    // Measured while it is flat, so the lean does not change where the pointer is on it.
    const r = flat.current ??= el.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / (r.width || 1))), y = Math.min(1, Math.max(0, (e.clientY - r.top) / (r.height || 1))), { across, down } = leans(x, y);
    el.dataset.follows = '';
    for (const [n, v] of [['across', `${across}deg`], ['down', `${down}deg`], ['x', `${(1 - x) * 100}%`], ['y', `${(1 - y) * 100}%`]] as const) el.style.setProperty(`--ds-${n}`, v);
  };
  return { 'data-shine': '', onPointerMove: lean, onPointerLeave: lie, onPointerCancel: lie, onPointerUp: (e: PointerEvent<HTMLDivElement>) => { if (e.pointerType === 'touch') lie(e); } };
}

export function Tray({ children, title, detail, level = 3 }: TrayProps) {
  const Heading = `h${level}` as const;
  return (
    <div className="ds-tray">
      {children}
      <Heading className="ds-tray-title">{title}</Heading>
      {detail && <p className="ds-tray-detail">{detail}</p>}
    </div>
  );
}
