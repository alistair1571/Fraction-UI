'use client';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { Button } from '../button/button.web';
import { Glyph } from '../icon/icon.web';
import { Input } from '../input/input.web';
import { Glide } from '../shared/glide.web';
import { play } from '../shared/motion.web';
import { Popup } from '../shared/popup.web';
import { Roll } from '../shared/roll.web';
import './pagination.css';
import { pagesOf, places, rangeOf, useTurn, type PaginationProps } from './pagination.props';

const Figure = ({ n }: { n: number }) => <><Roll text={String(n)} value={n} /><span className="ds-hidden">{n}</span></>;

/** Stands for the pages it leaves out, and takes any number. */
function Gap({ from, to, last, go }: { from: number; to: number; last: number; go: (page: number) => void }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const control = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLSpanElement>(null);
  const close = () => { setOpen(false); setText(''); control.current?.focus(); };
  useEffect(() => { if (open) box.current?.querySelector('input')?.focus(); }, [open]);
  const page = Number(text);
  const ok = /^\d+$/.test(text.trim()) && page >= 1 && page <= last;
  const send = () => { if (!ok) return; close(); go(page); };
  return (
    <span ref={box} className="ds-pages-gap" onKeyDown={(e) => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }} onBlur={(e) => { if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <button ref={control} className="ds-page" type="button" aria-label={`Pages ${from} to ${to}. Go to a page`} aria-haspopup="dialog" aria-expanded={open} onClick={() => (open ? close() : setOpen(true))}>…</button>
      {open && <Popup anchor={control} onClose={() => setOpen(false)} role="dialog" aria-label="Go to a page"><div className="ds-pages-go"><Input type="number" label={`Page, 1 to ${last}`} placeholder={`1 to ${last}`} value={text} onChange={setText} onSubmit={send} /><Button label="Go" disabled={!ok} onPress={send} /></div></Popup>}
    </span>
  );
}

export function Pagination({ page, total, noun, onChange, perPage = 25, href, look = 'pages' }: PaginationProps) {
  const nav = useRef<HTMLElement>(null);
  const { shown, busy, go } = useTurn(page, onChange);
  const [said, setSaid] = useState('');
  const last = pagesOf(total, perPage);
  const [first, end] = rangeOf(shown, total, perPage);
  const range = `${first} to ${end} of ${total} ${noun}`;
  const was = useRef(page);
  // Where the list ended before more was asked for.
  const count = useRef<number>(undefined);
  const list = () => { const el = nav.current?.previousElementSibling; return el?.matches('ul, ol') ? el : el?.querySelector('ul, ol'); };
  useEffect(() => {
    if (was.current === page) return;
    was.current = page;
    setSaid(look === 'more' ? `${Math.min(total, page * perPage)} of ${total} ${noun}` : `Page ${page}. ${range}`);
    const from = count.current;
    count.current = undefined;
    if (look !== 'more' || from === undefined) return;
    const fresh = [...(list()?.children ?? [])].slice(from) as HTMLElement[];
    fresh.forEach((el, i) => play(el, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 0, transform: 'translateY(12px)', offset: Math.min(i, 8) * 0.05 }, { opacity: 1, transform: 'none' }], 'move'));
    const start = fresh[0]?.querySelector<HTMLElement>('a[href], button:not(:disabled)') ?? fresh[0];
    if (start && !start.matches('a, button')) start.tabIndex = -1;
    start?.focus({ preventScroll: true });
  }, [page]);

  if (look === 'more') {
    const now = Math.min(total, page * perPage);
    const next = Math.min(perPage, total - now);
    return (
      <nav ref={nav} className="ds-pages" data-look="more" aria-label={`More ${noun}`}>
        {next > 0 && <Button label={`Show ${next} more`} variant="secondary" loading={busy} onPress={() => { count.current = list()?.children.length; go(page + 1); }} />}
        <p className="ds-pages-count">{next > 0 ? <><Figure n={now} />{` of ${total} ${noun}`}</> : `${total} ${noun}`}</p>
        <span className="ds-hidden" role="status">{said}</span>
      </nav>
    );
  }
  const One = ({ to, name, now, className = 'ds-page', children }: { to: number; name?: string; now?: boolean; className?: string; children: ReactNode }) => {
    const off = to < 1 || to > last;
    const shared = { className, 'aria-label': name, 'aria-current': now ? ('page' as const) : undefined };
    if (off) return <button {...shared} type="button" disabled>{children}</button>;
    if (!href) return <button {...shared} type="button" onClick={() => { if (!now) go(to); }}>{children}</button>;
    const press = (e: MouseEvent) => { if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); if (!now) go(to); };
    return <a {...shared} href={href(to)} onClick={press}>{children}</a>;
  };
  // Called as functions, so a press does not swap the control that has focus for a new one.
  const one = (key: string | number, props: Parameters<typeof One>[0]) => <li key={key}>{One(props)}</li>;
  return (
    <nav ref={nav} className="ds-pages" aria-label={`Pages of ${noun}`} aria-busy={busy || undefined}>
      <p className="ds-pages-count" data-busy={busy || undefined}>{last === 1 ? `${total} ${noun}` : <><Figure n={first} />{' to '}<Figure n={end} />{` of ${total} ${noun}`}</>}</p>
      {last > 1 && (
        <>
          <ul className="ds-pages-list">
            <Glide item on="[aria-current]" />
            {one('back', { to: shown - 1, name: 'Previous page', children: <Glyph name="previous" /> })}
            {places(shown, last).map((x, i) => (typeof x === 'number' ? one(x, { to: x, name: `Page ${x}`, now: x === shown, children: x }) : <li key={`gap-${i}`}><Gap from={x[0]} to={x[1]} last={last} go={go} /></li>))}
            {one('on', { to: shown + 1, name: 'Next page', children: <Glyph name="forward" /> })}
          </ul>
          <div className="ds-pages-brief">
            {One({ to: shown - 1, className: 'ds-page-word', children: 'Previous' })}
            <span className="ds-pages-at">{'Page '}<Figure n={shown} />{` of ${last}`}</span>
            {One({ to: shown + 1, className: 'ds-page-word', children: 'Next' })}
          </div>
        </>
      )}
      <span className="ds-hidden" role="status">{said}</span>
    </nav>
  );
}
