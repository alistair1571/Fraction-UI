'use client';
import { useEffect, useId, useRef, useState } from 'react';
import '../button/button.css';
import { Button } from '../button/button.web';
import '../icon-button/icon-button.css';
import '../count-badge/count-badge.css';
import { face, named } from '../count-badge/count-badge.props';
import { Glyph } from '../icon/icon.web';
import { Shut } from '../shared/shut';
import { play, useMoved } from '../shared/motion.web';
import { Popup } from '../shared/popup.web';
import { Roll } from '../shared/roll.web';
import { Text } from '../text/text.web';
import './popover.css';
import type { PopoverProps } from './popover.props';

/** What the panel holds, on its own for documentation. */
export function PopoverPanel({ id, title, detail, action, children, onClose }: Pick<PopoverProps, 'title' | 'detail' | 'action' | 'children'> & { id: string; onClose: () => void }) {
  return (
    <div className="ds-popover-in">
      {(title || detail) && (
        <div className="ds-popover-words">
          {title && <div id={id}><Text kind="heading" level={2}>{title}</Text></div>}
          {detail && <div id={`${id}-detail`}><Text kind="small">{detail}</Text></div>}
        </div>
      )}
      <Shut.Provider value={onClose}>{children}</Shut.Provider>
      {action && (
        <div className="ds-popover-end">
          <Button label="Cancel" variant="secondary" onPress={onClose} />
          <Button label={action.label} variant={action.variant ?? 'primary'} onPress={() => { onClose(); action.onPress(); }} />
        </div>
      )}
    </div>
  );
}

export function Popover({ label, about, icon, size = 'md', count, ...rest }: PopoverProps) {
  const id = useId();
  const control = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const close = (back = true) => { setOpen(false); if (back) control.current?.focus(); };
  useEffect(() => {
    if (!open) return;
    const box = panel.current!.querySelector<HTMLElement>('[role=dialog]')!;
    // A question starts on Cancel, which is the first button.
    (box.querySelector<HTMLElement>(rest.action ? '.ds-popover-end > button' : 'a[href], button:not(:disabled), input:not(:disabled), select, textarea, [tabindex="0"]') ?? box).focus({ preventScroll: true });
  }, [open]);
  const own = about ? `${label}, ${about}` : label;
  const waiting = icon && count && count.count > 0 ? count : undefined;
  const name = waiting ? named(own, waiting.count, waiting.label) : own;
  // The bell gives one small swing for the first new one.
  const any = !!waiting;
  const moved = useMoved(any);
  const had = useRef(any);
  useEffect(() => {
    if (any && !had.current) play(control.current!.querySelector('.ds-icon')!, [0, 12, -10, 6, -3, 0].map((n) => ({ transform: `rotate(${n}deg)`, transformOrigin: '50% 10%' })), 'move');
    had.current = any;
  }, [any]);
  const trigger = {
    ref: control, type: 'button', 'data-size': size, 'data-open': open || undefined, 'aria-haspopup': 'dialog', 'aria-expanded': open, 'aria-controls': open ? `${id}-panel` : undefined,
    'aria-label': icon || about ? name : undefined, onClick: () => (open ? close() : setOpen(true)),
  } as const;
  return (
    <span
      ref={panel}
      className="ds-popover"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }}
      onBlur={(e) => { if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close(false); }}
    >
      {icon
        ? <button {...trigger} className="ds-icon-button" data-variant="plain" title={open ? undefined : label}><Glyph name={icon} />{waiting && <span className="ds-count" data-moved={moved || undefined} aria-hidden="true">{waiting.count > 99 ? face(waiting.count) : <Roll text={face(waiting.count)} value={waiting.count} />}</span>}</button>
        : <button {...trigger} className="ds-button" data-variant="secondary"><span className="ds-button-label">{label}</span>{!rest.action && <Glyph name="expand" />}</button>}
      {open && (
        <Popup anchor={control} onClose={close} id={`${id}-panel`} role="dialog" tabIndex={-1} className="ds-popover-panel" {...(rest.title ? { 'aria-labelledby': id } : { 'aria-label': name })} {...(rest.detail ? { 'aria-describedby': `${id}-detail` } : {})}>
          <PopoverPanel id={id} {...rest} onClose={close} />
        </Popup>
      )}
    </span>
  );
}
