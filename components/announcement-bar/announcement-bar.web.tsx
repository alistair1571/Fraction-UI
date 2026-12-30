'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Glyph } from '../icon/icon.web';
import { Fold } from '../shared/fold.web';
import { timing, useArrive } from '../shared/motion.web';
import { useAnchor } from '../shared/provider.web';
import { around, refocus } from '../shared/refocus';
import './announcement-bar.css';
import { daysLeft, ending, used, type AnnouncementBarProps } from './announcement-bar.props';

export function AnnouncementBar({ text, action, tone = 'muted', trial, onClose }: AnnouncementBarProps) {
  const ref = useRef<HTMLElement>(null);
  const came = useArrive(ref);
  // It stays closed until the message changes.
  const [closed, setClosed] = useState<string>();
  const open = closed !== text;
  const anchor = useAnchor(action?.href ?? '');
  const last = ending(trial);
  const words = [trial && daysLeft(trial), text].filter(Boolean).join(' ');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const close = () => {
    const parents = around(ref.current).slice(0);
    setClosed(text);
    const done = () => { onClose?.(); refocus(parents); };
    const wait = timing(ref.current!, 'move-fast').ms;
    if (wait) timer.current = setTimeout(done, wait); else done();
  };
  return (
    <section ref={ref} className="ds-announce" aria-label="Announcement">
      <Fold open={open}>
        <div className="ds-announce-in" data-trial={trial ? true : undefined}>
          <p className="ds-announce-words">
            {(tone === 'caution' || last) && <Glyph name="warning" tone="caution" />}
            {trial && <><b>{daysLeft(trial)}</b>{' '}</>}
            {text}
            {action && <>{' '}{action.href !== undefined ? <a className="ds-announce-act" {...anchor}>{action.label}</a> : <button className="ds-announce-act" type="button" onClick={action.onPress}>{action.label}</button>}</>}
          </p>
          {onClose && !last && <button className="ds-announce-close" type="button" aria-label="Close" onClick={close}><Glyph name="close" /></button>}
          {trial && <span className="ds-announce-line" style={{ '--ds-part': used(trial) } as CSSProperties} />}
        </div>
      </Fold>
      <span className="ds-hidden" role="status">{came && open ? words : ''}</span>
    </section>
  );
}
