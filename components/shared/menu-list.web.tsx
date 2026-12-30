'use client';
import { useEffect, useId, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { Avatar } from '../avatar/avatar.web';
import { Glyph } from '../icon/icon.web';
import '../menu/menu.css';
import { choosing, inOrder, isLong, kindOf, type MenuItem, type MenuProps } from '../menu/menu.props';
import { Glide } from './glide.web';
import { timing } from './motion.web';
import { Narrow } from './narrow.web';
import './popup.css';
import { Popup, type Point } from './popup.web';
import { useAnchor, useGo } from './provider.web';

function Item({ item, kind, picked, onDone, onPick }: { item: MenuItem; kind: 'person' | 'organisation'; /** Just pressed. */ picked: boolean | undefined; onDone: () => void; onPick: () => void }) {
  const anchor = useAnchor(item.href ?? '');
  const shared = {
    className: 'ds-menu-item', ...(item.chosen === undefined ? { role: 'menuitem' } : { role: 'menuitemradio', 'aria-checked': picked ?? item.chosen }), tabIndex: -1, 'data-picked': picked || undefined, 'data-tone': item.tone, 'aria-disabled': item.disabled || undefined,
    onPointerMove: (e: { currentTarget: HTMLElement }) => { if (document.activeElement !== e.currentTarget) e.currentTarget.focus({ preventScroll: true }); },
  };
  const content = (
    <>
      {item.face ? <Avatar size="sm" kind={kind} {...item.face} /> : item.icon && <Glyph name={item.icon} />}
      <span className="ds-menu-text"><span>{item.label}</span>{item.detail && <>{' '}<span className="ds-menu-detail">{item.detail}</span></>}</span>
      {(picked ?? item.chosen) && <Glyph name="check" />}
    </>
  );
  if (item.href !== undefined && !item.disabled) return <a {...shared} {...anchor} onClick={(e) => { anchor.onClick(e); onDone(); }}>{content}</a>;
  // Focus goes back to the button first, so a Dialog opened from here returns it there.
  return <button {...shared} type="button" onClick={() => { if (item.disabled) return; if (item.chosen === undefined) onDone(); else onPick(); item.onPress?.(); }}>{content}</button>;
}

/** The list of actions and all its keys. children draws the button that opens it, with what that button needs. */
export function MenuList({ items, title, name, rightClick, person, align = 'end', children, className = 'ds-menu', ...rest }: {
  items: MenuItem[]; title: string; name: string; rightClick?: boolean | undefined; person?: MenuProps['person']; align?: 'start' | 'end'; className?: string;
  children: (trigger: ReturnType<typeof triggerFor>, open: boolean) => ReactNode;
} & Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'title'>) {
  const id = useId();
  const control = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const from = useRef<'first' | 'last'>('first');
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState<Point>();
  const [picked, setPicked] = useState<string>();
  const go = useGo();
  const shown = inOrder(items);
  const kind = kindOf(items, person);
  const long = isLong(items);
  const all = () => [...(list.current?.querySelectorAll<HTMLElement>('[role^=menuitem]') ?? [])];
  const show = (which: 'first' | 'last', point?: Point) => { from.current = which; setAt(point); setOpen(true); };
  const close = (back = true) => { setOpen(false); setPicked(undefined); if (back) control.current?.focus(); };
  // The tick is seen on the new one before the list goes.
  const pick = (label: string) => { const wait = timing(control.current!, 'effect').ms; if (!wait || !list.current) return close(); setPicked(label); setTimeout(close, wait); };
  useEffect(() => { if (open) all().at(from.current === 'first' ? 0 : -1)?.focus({ preventScroll: true }); }, [open]);

  // The row or card it sits in opens it too, at the pointer. Shift leaves the browser's own menu, and so do links and fields.
  useEffect(() => {
    const area = rightClick ? control.current?.closest<HTMLElement>('.ds-row, .ds-card') : null;
    if (!area) return;
    area.dataset.menu = '';
    let timer: ReturnType<typeof setTimeout> | undefined;
    let start: Point = { x: 0, y: 0 };
    const ours = (e: Event) => { const to = e.target as Element; return to.closest('[data-menu]') === area && !to.closest('a, input, textarea, select, .ds-popup'); };
    const open = (point?: Point) => { area.dataset.lit = ''; show('first', point); };
    const menu = (e: globalThis.MouseEvent) => { if (e.shiftKey || !ours(e)) return; e.preventDefault(); clearTimeout(timer); open(e.button === 2 || e.ctrlKey ? { x: e.clientX, y: e.clientY } : undefined); };
    // Safari on iPhone sends no event of its own for a long press.
    const down = (e: PointerEvent) => { if (e.pointerType !== 'touch' || !ours(e) || (e.target as Element).closest('button')) return; start = { x: e.clientX, y: e.clientY }; timer = setTimeout(() => open(start), 500); };
    const move = (e: PointerEvent) => { if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) clearTimeout(timer); };
    const up = () => clearTimeout(timer);
    area.addEventListener('contextmenu', menu);
    area.addEventListener('pointerdown', down);
    area.addEventListener('pointermove', move);
    for (const end of ['pointerup', 'pointercancel'] as const) area.addEventListener(end, up);
    return () => {
      delete area.dataset.menu;
      up();
      area.removeEventListener('contextmenu', menu);
      area.removeEventListener('pointerdown', down);
      area.removeEventListener('pointermove', move);
      for (const end of ['pointerup', 'pointercancel'] as const) area.removeEventListener(end, up);
    };
  }, [rightClick]);
  useEffect(() => { if (!open) delete control.current?.closest<HTMLElement>('[data-lit]')?.dataset.lit; }, [open]);

  const keys = (e: KeyboardEvent) => {
    if (!open) {
      if (e.target !== control.current || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
      e.preventDefault();
      show(e.key === 'ArrowDown' ? 'first' : 'last');
      return;
    }
    if (long) return;
    const rows = all();
    const at = rows.indexOf(document.activeElement as HTMLElement);
    const go = (to: number) => { e.preventDefault(); rows[(to + rows.length) % rows.length]?.focus(); };
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'Tab') close();
    else if (e.key === 'ArrowDown') go(at + 1);
    else if (e.key === 'ArrowUp') go(at < 0 ? -1 : at - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(-1);
    else if (e.key === ' ') { e.preventDefault(); rows[at]?.click(); }
    else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const now = Date.now();
      const text = (now - typed.current.at < 700 ? typed.current.text : '') + e.key.toLowerCase();
      typed.current = { text, at: now };
      const same = [...text].every((c) => c === text[0]);
      const order = rows.map((_, i) => (i + Math.max(0, at) + (same ? 1 : 0)) % rows.length);
      const found = order.find((i) => shown[i]!.label.toLowerCase().startsWith(same ? text[0]! : text));
      if (found !== undefined) go(found);
    }
  };

  const destroys = shown.findIndex((x) => x.tone);
  return (
    <span {...rest} className={className} onKeyDown={keys} onClick={(e) => e.stopPropagation()} onBlur={(e) => { if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close(false); }}>
      {children(triggerFor(control, id, open, () => (open ? close() : show('first'))), open)}
      {open && long && (
        <Narrow
          anchor={control}
          name={name}
          placeholder="Search"
          chosen={shown.find((x) => x.chosen)?.label}
          items={shown.map((x) => ({ value: x.label, label: x.label, detail: x.detail, disabled: x.disabled, apart: x.apart, lead: x.face ? <Avatar size="sm" kind={kind} {...x.face} /> : x.icon && <Glyph name={x.icon} /> }))}
          onPick={(label) => { const item = shown.find((x) => x.label === label)!; if (item.disabled) return; close(); if (item.href !== undefined) go(item.href); else item.onPress?.(); }}
          onClose={close}
        />
      )}
      {open && !long && (
        <Popup anchor={control} at={at} align={align} onClose={close}>
          <p className="ds-menu-title" aria-hidden="true">{title}</p>
          {person && !choosing(items) && <div className="ds-menu-who"><Avatar name={person.name} {...(person.src ? { src: person.src } : {})} /><span className="ds-menu-text"><span>{person.name}</span>{person.detail && <span className="ds-menu-detail">{person.detail}</span>}</span></div>}
          <ul ref={list} className="ds-menu-list" role="menu" id={`${id}-list`} aria-label={name}>
            <Glide item on=".ds-menu-item:focus" />
            {shown.map((item, i) => (
              <li key={item.label} role="none" data-divided={(i > 0 && (i === destroys || item.apart)) || undefined}><Item item={item} kind={kind} picked={picked === undefined || item.chosen === undefined ? undefined : picked === item.label} onDone={close} onPick={() => pick(item.label)} /></li>
            ))}
          </ul>
        </Popup>
      )}
    </span>
  );
}

const triggerFor = (ref: React.RefObject<HTMLButtonElement | null>, id: string, open: boolean, onClick: () => void) => ({
  ref, type: 'button', id, 'data-open': open || undefined, 'aria-haspopup': 'menu', 'aria-expanded': open, 'aria-controls': open ? `${id}-list` : undefined, onClick,
}) as const;
