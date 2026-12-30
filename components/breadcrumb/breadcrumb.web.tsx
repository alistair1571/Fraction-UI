'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import { Glyph } from '../icon/icon.web';
import { MenuList } from '../shared/menu-list.web';
import { useMoves } from '../shared/motion.web';
import { useAnchor } from '../shared/provider.web';
import './breadcrumb.css';
import { cut, most, type BreadcrumbProps } from './breadcrumb.props';

const Name = ({ text }: { text: string }) => (cut(text) === text ? text : <><span aria-hidden="true">{cut(text)}</span><span className="ds-hidden">{text}</span></>);
function Up({ label, href }: { label: string; href: string }) {
  const anchor = useAnchor(href);
  return <a className="ds-crumb-link" {...anchor} title={cut(label) === label ? undefined : label}><Name text={label} /></a>;
}

export function Breadcrumb({ items, current }: BreadcrumbProps) {
  const list = useRef<HTMLOListElement>(null);
  /** 2: all of it fits. 1: with the middle folded. 0: only the level above and this page. */
  const [room, setRoom] = useState(2);
  const fits = room === 2;
  const [open, setOpen] = useState(false);
  useMoves(list, { way: 'side' });
  const names = [...items.map((x) => x.label), current].join('/');
  useLayoutEffect(() => { setOpen(false); }, [names]);
  // How wide all of it would be, against the room there is.
  useLayoutEffect(() => {
    const el = list.current!;
    const measure = () => {
      const fit = (list: string[]) => {
        const copy = el.cloneNode(false) as HTMLElement;
        copy.setAttribute('aria-hidden', 'true');
        copy.className += ' ds-crumbs-measure';
        for (const name of list) { const li = document.createElement('li'); li.className = 'ds-crumb'; li.textContent = cut(name); copy.append(li); }
        el.after(copy);
        const wide = copy.scrollWidth;
        copy.remove();
        return wide <= el.clientWidth;
      };
      if (!el.clientWidth) return;
      const all = names.split('/');
      setRoom(fit(all) ? 2 : fit([all[0]!, '…', ...all.slice(-2)]) ? 1 : 0);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [names]);

  // With the least room, the first level goes into the list as well.
  const from = room === 0 ? 0 : 1;
  const middle = items.slice(from, -1);
  const folded = !open && middle.length > 0 && (items.length + 1 > most || !fits);
  const last = items.at(-1);
  const back = useAnchor(last?.href ?? '');
  const more = `Show ${middle.length} more ${middle.length === 1 ? 'level' : 'levels'}`;
  const show = () => { setOpen(true); requestAnimationFrame(() => list.current?.querySelectorAll('a')[1]?.focus()); };
  const li = (label: string, i: number) => <li key={`${label}-${i}`} className="ds-crumb">{i > 0 && <Glyph name="forward" size="sm" />}<Up {...items[i]!} /></li>;
  return (
    <nav className="ds-crumbs" aria-label="Breadcrumb">
      <ol ref={list} className="ds-crumbs-list">
        {items.map((x, i) => (folded && i >= from && i < items.length - 1 ? (i > from ? null : (
          <li key="more" className="ds-crumb">
            {i > 0 && <Glyph name="forward" size="sm" />}
            {/* With room they open in place. Without it, they are a list to choose from. */}
            {fits ? <button className="ds-crumb-more" type="button" aria-label={more} onClick={show}>…</button> : (
              <MenuList items={middle} title="Levels in between" name={more} align="start">
                {(trigger) => <button {...trigger} className="ds-crumb-more" aria-label={more}>…</button>}
              </MenuList>
            )}
          </li>
        )) : li(x.label, i)))}
        <li key={`${current}-${items.length}`} className="ds-crumb"><Glyph name="forward" size="sm" /><span className="ds-crumb-now" aria-current="page" title={cut(current) === current ? undefined : current}><Name text={current} /></span></li>
      </ol>
      {last && <a className="ds-crumb-back" {...back}><Glyph name="previous" />{cut(last.label)}</a>}
    </nav>
  );
}
