'use client';
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { Avatar } from '../avatar/avatar.web';
import { Button } from '../button/button.web';
import { Glyph } from '../icon/icon.web';
import { IconButton } from '../icon-button/icon-button.web';
import { Fold } from '../shared/fold.web';
import { useMoves } from '../shared/motion.web';
import { useAnchor } from '../shared/provider.web';
import { Skeleton } from '../skeleton/skeleton.web';
import { Text } from '../text/text.web';
import { Missed } from '../shared/missed.web';
import { Bell } from './bell.web';
import './notification-list.css';
import { ago, answered, parted, useNow, type NotificationListProps } from './notification-list.props';

type News = NotificationListProps['items'][number];

function Row({ item, now, turn, onRead, onGo }: { item: News; now: Date; /** Its place in line, when all are read together. */ turn: number; onRead: () => void; /** It opens something else. */ onGo?: (() => void) | undefined }) {
  const anchor = useAnchor(item.href ?? '');
  const [answer, setAnswer] = useState<string>();
  const said = useRef<HTMLSpanElement>(null);
  // The buttons have gone, so focus stays with the answer.
  useEffect(() => { if (answer && (document.activeElement === document.body || said.current?.parentElement?.contains(document.activeElement))) said.current?.focus(); }, [answer]);
  const words = (
    <>
      <span className="ds-news-pip" aria-hidden="true" />
      {item.from && <Avatar name={item.from.name} size="sm" {...(item.from.src ? { src: item.from.src } : {})} />}
      <span className="ds-news-words">
        <span className="ds-news-title">{!item.read && <span className="ds-hidden">New. </span>}{item.title}</span>
        {item.detail && <span className="ds-news-detail">{item.detail}</span>}
        <time className="ds-news-time" dateTime={item.at} suppressHydrationWarning>{ago(item.at, now)}</time>
      </span>
    </>
  );
  const asks = item.actions?.length || answer;
  const pressable = !asks && (item.href !== undefined || item.onPress);
  return (
    <li className="ds-news" data-new={!item.read || undefined} style={{ '--ds-turn': Math.min(turn, 12) } as CSSProperties}>
      {!pressable ? <div className="ds-news-in">{words}</div>
        : item.href !== undefined ? <a className="ds-news-in" {...anchor} onClick={(e) => { onRead(); anchor.onClick(e); if (!e.metaKey && !e.ctrlKey && !e.shiftKey) onGo?.(); }}>{words}</a>
        : <button className="ds-news-in" type="button" onClick={() => { onRead(); onGo?.(); item.onPress?.(); }}>{words}</button>}
      {asks && (
        <div className="ds-news-acts" data-from={item.from ? true : undefined}>
          {answer ? <span ref={said} className="ds-news-answer" tabIndex={-1}><Glyph name="check" />{answer}</span> : item.actions!.slice(0, 2).map((a, i) => (
            <Button key={a.label} label={a.label} about={item.title} size="sm" variant={i ? 'quiet' : 'secondary'} onPress={async () => { const done = await a.onPress(); if (done === true) { setAnswer(answered(a.label)); onRead(); return; } return done; }} />
          ))}
        </div>
      )}
    </li>
  );
}

export function NotificationList({ unread, ...props }: NotificationListProps) {
  if (props.look !== 'bell') return <List {...props} />;
  return <Bell count={unread ?? props.items.filter((x) => !x.read).length}>{(close) => <List {...props} look="panel" onClose={close} />}</Bell>;
}

/** onClose is there when it stands in the bell. */
function List({ items, onRead, waiting = 0, onShow, onMore, settingsHref, loading, error, look = 'panel', onClose }: Omit<NotificationListProps, 'unread'> & { onClose?: () => void }) {
  const id = useId();
  const now = useNow();
  const box = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const [turns, setTurns] = useState<string[]>([]);
  const [said, setSaid] = useState('');
  const [more, setMore] = useState(false);
  const [missed, setMissed] = useState(false);
  useMoves(list, { of: '.ds-news', way: 'drop' });
  const fresh = items.filter((x) => !x.read).map((x) => x.id);
  const all = () => { setTurns(fresh); onRead(fresh); setSaid('All marked as read'); box.current!.focus({ preventScroll: true }); };
  // A number, once, and not each line.
  const had = useRef(waiting);
  useEffect(() => { if (waiting > had.current) setSaid(`${waiting} new`); had.current = waiting; }, [waiting]);

  const load = useRef(() => {});
  load.current = () => { if (more || !onMore) return; setMore(true); setMissed(false); void onMore().catch(() => setMissed(true)).finally(() => setMore(false)); };
  const can = !!onMore;
  useEffect(() => {
    if (!can || !end.current || typeof IntersectionObserver === 'undefined') return;
    const watch = new IntersectionObserver(([e]) => { if (e!.isIntersecting) load.current(); });
    watch.observe(end.current);
    return () => watch.disconnect();
  }, [can, items.length]);

  const settings = useAnchor(settingsHref ?? '');
  return (
    <section ref={box} className="ds-newslist" data-look={look} aria-labelledby={id} tabIndex={-1}>
      <div className="ds-newslist-head">
        <div id={id}><Text kind="heading" level={2}>Notifications</Text></div>
        {fresh.length > 0 && !loading && !error && <button className="ds-newslist-act" type="button" onClick={all}>Mark all as read</button>}
        {onClose && <span className="ds-newslist-close"><IconButton icon="close" label="Close" onPress={onClose} /></span>}
      </div>
      <Fold open={waiting > 0 && !!onShow && !loading && !error}><div className="ds-newslist-wait"><Button label={waiting > 0 ? `${waiting} new` : 'New'} size="sm" variant="secondary" onPress={() => { box.current!.focus({ preventScroll: true }); onShow?.(); }} /></div></Fold>
      {loading ? <div className="ds-newslist-load"><Skeleton label="Loading notifications" picture count={4} /></div>
        : error ? <p className="ds-newslist-error" role="alert"><Glyph name="error" /><span>{error}</span>{onShow && <button className="ds-newslist-act" type="button" onClick={onShow}>Try again</button>}</p>
        : items.length === 0 ? <p className="ds-newslist-none">You have seen everything</p>
        : (
          <div ref={list} className="ds-newslist-all">
            {parted(items, now).map((p) => (
              <div key={p.name} className="ds-newslist-part">
                <h3 className={p.name === 'Today' ? 'ds-hidden' : 'ds-newslist-day'}>{p.name}</h3>
                <ul>{p.items.map((x) => <Row key={x.id} item={x} now={now} turn={Math.max(0, turns.indexOf(x.id))} onRead={() => { if (!x.read) onRead([x.id]); }} onGo={onClose} />)}</ul>
              </div>
            ))}
          </div>
        )}
      {onMore && !loading && !error && items.length > 0 && <div ref={end} className="ds-newslist-more">{missed && <Missed>Older ones could not be shown. Check your connection and try again.</Missed>}<Button label="Show older" size="sm" variant="quiet" loading={more} onPress={() => load.current()} /></div>}
      {settingsHref !== undefined && <div className="ds-newslist-foot"><a className="ds-newslist-act" {...settings} onClick={(e) => { settings.onClick(e); onClose?.(); }}>Choose what you hear about</a></div>}
      <span className="ds-hidden" role="status">{said}</span>
    </section>
  );
}
