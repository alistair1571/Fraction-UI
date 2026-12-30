import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import '../count-badge/count-badge.css';
import '../icon-button/icon-button.css';
import { Glyph } from '../icon/icon.web';
import { play } from '../shared/motion.web';
import { Popup } from '../shared/popup.web';
import { Roll } from '../shared/roll.web';
import { bellName, nine, rest, turns } from './notification-list.props';

/** The bell, and the list that grows out of it. It never opens by itself. */
export function Bell({ count, children }: { count: number; children: (close: () => void) => ReactNode }) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState('');
  const close = (back = true) => { setOpen(false); if (back) button.current?.focus(); };
  // The number stays on the badge while it shrinks away.
  const shown = useRef(count);
  if (count) shown.current = count;
  const had = useRef(count);
  const swung = useRef(0);
  useEffect(() => {
    const more = count > had.current;
    had.current = count;
    if (!more) return;
    setSaid(bellName(count));
    if (Date.now() - swung.current < rest) return;
    swung.current = Date.now();
    play(button.current!.querySelector('.ds-icon')!, turns.map((n) => ({ transform: `rotate(${n}deg)`, transformOrigin: '50% 10%' })), 'move');
  }, [count]);
  useEffect(() => { if (open) panel.current?.querySelector<HTMLElement>('.ds-newslist')?.focus({ preventScroll: true }); }, [open]);
  return (
    <span
      className="ds-bell"
      onKeyDown={(e) => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }}
      onBlur={(e) => { if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close(false); }}
    >
      <button ref={button} type="button" className="ds-icon-button" data-variant="plain" data-size="md" data-open={open || undefined} aria-label={`Notifications, ${bellName(count)}`} title={open ? undefined : 'Notifications'} aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => (open ? close() : setOpen(true))}>
        <Glyph name="notifications" />
        <span className="ds-count" data-none={!count || undefined} aria-hidden="true">{shown.current > 0 && <Roll text={nine(shown.current)} value={shown.current} />}</span>
      </button>
      {open && <Popup anchor={button} align="end" onClose={close} id={id} role="dialog" aria-label="Notifications" className="ds-bell-panel"><div ref={panel}>{children(close)}</div></Popup>}
      <span className="ds-hidden" role="status">{said}</span>
    </span>
  );
}
