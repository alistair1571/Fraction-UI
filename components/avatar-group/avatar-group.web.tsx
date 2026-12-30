'use client';
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { Avatar } from '../avatar/avatar.web';
import { useMoves } from '../shared/motion.web';
import { Popup } from '../shared/popup.web';
import './avatar-group.css';
import { crowd, useHere, type AvatarGroupProps, type Here } from './avatar-group.props';

const color = (hue: number) => ({ '--ds-hue': `var(--color-data${hue})` }) as CSSProperties;
const face = (p: { name: string; src?: string }, size: 'sm' | 'md') => <Avatar name={p.name} size={size} {...(p.src ? { src: p.src } : {})} />;

export function AvatarGroup({ live, ...props }: AvatarGroupProps) {
  return live ? <Now {...props} /> : <Group {...props} />;
}
function Group(props: AvatarGroupProps) {
  const { size = 'sm' } = props;
  const { shown, more, words } = crowd(props);
  if (!shown.length) return null;
  return (
    <span className="ds-avatars" role="img" aria-label={words} data-size={size}>
      {shown.map((p, i) => <span key={i} className="ds-avatars-one">{face(p, size)}</span>)}
      {more > 0 && <span className="ds-avatars-one ds-avatars-more" aria-hidden="true">+{more}</span>}
    </span>
  );
}
/** The people here now, in their colours. Pressing them lists everyone. */
function Now({ people, max, size = 'sm' }: AvatarGroupProps) {
  const id = useId();
  const all = useHere(people);
  const box = useRef<HTMLSpanElement>(null);
  const control = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const { shown, more, words } = crowd({ people: all, ...(max ? { max } : {}) });
  useMoves(box);
  const close = (back = true) => { setOpen(false); if (back) control.current?.focus(); };
  useEffect(() => { if (open) (list.current?.querySelector<HTMLElement>('button') ?? list.current)?.focus({ preventScroll: true }); }, [open]);
  if (!all.length) return null;
  const line = (p: Here) => <>{<span className="ds-avatars-one" style={color(p.hue)}>{face(p, 'sm')}</span>}<span className="ds-avatars-who"><span>{p.name}</span>{p.doing && <span>{p.until ? 'Just left' : p.doing}</span>}</span></>;
  return (
    <span className="ds-avatars-live" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }} onBlur={(e) => { if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close(false); }}>
      <button ref={control} type="button" className="ds-avatars-open" aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? `${id}-list` : undefined} aria-label={`Here now: ${words}`} onClick={() => (open ? close() : setOpen(true))}>
        <span ref={box} className="ds-avatars" data-size={size} aria-hidden="true">
          {(shown as Here[]).map((p) => <span key={p.name} className="ds-avatars-one" data-away={p.until ? '' : undefined} title={p.name} style={color(p.hue)}>{face(p, size)}</span>)}
          {more > 0 && <span key="more" className="ds-avatars-one ds-avatars-more">+{more}</span>}
        </span>
      </button>
      {open && (
        <Popup anchor={control} align="end" onClose={close} role="dialog" aria-label="Here now">
          <ul ref={list} id={`${id}-list`} className="ds-avatars-list" tabIndex={-1}>
            {all.map((p) => <li key={p.name}>{p.onPress && !p.until ? <button type="button" onClick={() => { close(); p.onPress!(); }}>{line(p)}</button> : <div>{line(p)}</div>}</li>)}
          </ul>
        </Popup>
      )}
    </span>
  );
}
