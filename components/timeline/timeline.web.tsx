'use client';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Avatar } from '../avatar/avatar.web';
import { Button } from '../button/button.web';
import { Glyph } from '../icon/icon.web';
import '../link/link.css';
import { useNow } from '../notification-list/notification-list.props';
import { Fold } from '../shared/fold.web';
import { useMoves } from '../shared/motion.web';
import { useAnchor } from '../shared/provider.web';
import { Skeleton } from '../skeleton/skeleton.web';
import { Missed } from '../shared/missed.web';
import './timeline.css';
import { byDay, dayName, latestOf, newOnes, timeOf, type Event, type TimelineProps } from './timeline.props';

function One({ item, fresh }: { item: Event; fresh: boolean }) {
  const id = useId();
  const anchor = useAnchor(item.href ?? '');
  const [open, setOpen] = useState(false);
  const at = new Date(item.at);
  return (
    <li className="ds-past-event" data-new={fresh || undefined}>
      <span className="ds-past-mark" aria-hidden="true">
        {item.by ? <Avatar name={item.by.name} size="sm" {...(item.by.src ? { src: item.by.src } : {})} /> : item.icon ? <span className="ds-past-icon" data-tone={item.tone}><Glyph name={item.icon} size="sm" /></span> : <span className="ds-past-dot" />}
      </span>
      <div className="ds-past-words">
        <p className="ds-past-title">{item.href !== undefined ? <a className="ds-link" data-tone="default" {...anchor}>{item.title}</a> : item.title}</p>
        {item.change && <p className="ds-past-change"><span className="ds-hidden">from </span><s>{item.change.from}</s><span className="ds-hidden"> to</span> <span>{item.change.to}</span></p>}
        {item.detail && <p className="ds-past-detail">{item.detail}</p>}
        {item.also?.length ? (
          <>
            <button className="ds-past-more" type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{open ? 'Show fewer' : `Show all ${item.also.length}`}<span className="ds-hidden">, {item.title}</span><Glyph name="expand" size="sm" /></button>
            <Fold open={open} id={id}><ul className="ds-past-also">{item.also.map((x, i) => <li key={i}>{x}</li>)}</ul></Fold>
          </>
        ) : null}
      </div>
      <time className="ds-past-at" dateTime={item.at} suppressHydrationWarning><span className="ds-hidden">{dayName(at)}, </span>{timeOf(at)}</time>
    </li>
  );
}

export function Timeline({ label, items, order = 'newest', onMore, loading }: TimelineProps) {
  const id = useId();
  const now = useNow();
  const box = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [missed, setMissed] = useState(false);
  // What was there when it opened, so only news performs and is read out.
  const [first] = useState(() => ({ ids: new Set<string>(), latest: 0, ready: false }));
  if (!first.ready && !loading && items.length) { first.ready = true; first.latest = latestOf(items); items.forEach((x) => first.ids.add(x.id)); }
  const fresh = first.ready ? newOnes(items, first.ids, first.latest) : [];
  useMoves(box, { of: '.ds-past-event', way: 'drop' });
  // When the button goes with the last of them, focus moves to the first one that came.
  const asked = useRef<number>(undefined);
  useLayoutEffect(() => {
    if (asked.current === undefined || onMore) return;
    const next = box.current?.querySelectorAll<HTMLElement>('.ds-past-event')[asked.current];
    asked.current = undefined;
    if (!next || (document.activeElement && document.activeElement !== document.body)) return;
    next.tabIndex = -1;
    next.focus({ preventScroll: true });
  });
  const more = () => { if (busy || !onMore) return; asked.current = items.length; setBusy(true); setMissed(false); void onMore().catch(() => setMissed(true)).finally(() => setBusy(false)); };
  const days = byDay(items, order, now);
  const news = fresh.toSorted((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())[0];
  return (
    <div className="ds-past">
      {loading ? <Skeleton label={`Loading ${label}`} picture count={3} /> : (
        <div ref={box} className="ds-past-days" role="group" aria-label={label}>
          {days.map((d) => (
            <section key={d.key} className="ds-past-day">
              <h3 id={`${id}-${d.key}`} suppressHydrationWarning>{d.day}</h3>
              <ol aria-labelledby={`${id}-${d.key}`} reversed={order === 'newest' || undefined}>{d.items.map((x) => <One key={x.id} item={x} fresh={fresh.includes(x)} />)}</ol>
            </section>
          ))}
          {!days.length && <p className="ds-past-detail">Nothing has happened yet</p>}
        </div>
      )}
      {onMore && !loading && days.length > 0 && <div className="ds-past-older">{missed && <Missed>{`${order === 'newest' ? 'Older' : 'More'} ones could not be shown. Check your connection and try again.`}</Missed>}<Button label={order === 'newest' ? 'Show older' : 'Show more'} size="sm" variant="secondary" loading={busy} onPress={more} /></div>}
      <span className="ds-hidden" role="status">{news ? news.title : ''}</span>
    </div>
  );
}
