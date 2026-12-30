'use client';
import { Children, useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { IconButton } from '../icon-button/icon-button.web';
import { Link } from '../link/link.web';
import { moves } from '../shared/motion.web';
import './carousel.css';
import { Covers } from './covers.web';
import { placeOf, type CarouselProps } from './carousel.props';

export function Carousel({ show, ...rest }: CarouselProps) { return show === 'covers' ? <Covers {...rest} /> : <Row show={show} {...rest} />; }

function Row({ label, children, show = 'several', title, seeAll, level = 2, onShown, loading = false }: Omit<CarouselProps, 'show'> & { show?: 'several' | 'one' | undefined }) {
  const row = useRef<HTMLUListElement>(null);
  const things = Children.toArray(children);
  const count = things.length;
  const [seen, setSeen] = useState<{ first: number; last: number; start: boolean; end: boolean }>();
  const told = useRef(0);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const look = useCallback(() => {
    const el = row.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const still = !moves(el);
    const whole: number[] = [];
    [...el.children].forEach((li, i) => {
      const r = li.getBoundingClientRect();
      const out = Math.max(box.left - r.left, r.right - box.right, 0) / (r.width || 1);
      if (out < 0.05) whole.push(i);
      // What comes in grows to its full size at the edge, and what leaves shrinks.
      const inner = li.firstElementChild as HTMLElement;
      inner.style.transform = still || out < 0.01 ? '' : `scale(${1 - Math.min(1, out) * 0.07})`;
      inner.style.transformOrigin = r.left < box.left ? '100% 40%' : '0 40%';
    });
    const at = Math.abs(el.scrollLeft);
    const next = { first: whole[0] ?? 0, last: whole.at(-1) ?? 0, start: at < 4, end: at > el.scrollWidth - el.clientWidth - 4 };
    setSeen((was) => (was && was.first === next.first && was.last === next.last && was.start === next.start && was.end === next.end ? was : next));
    clearTimeout(settle.current);
    settle.current = setTimeout(() => { if (told.current !== next.first) { told.current = next.first; onShown?.(next.first); } }, 150);
  }, [onShown]);
  useLayoutEffect(() => {
    look();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(look);
    watch.observe(row.current!);
    return () => watch.disconnect();
  }, [look, count, loading]);
  useEffect(() => () => clearTimeout(settle.current), []);
  // An arrow moves by what is in view, less one, so people keep their place.
  const by = (way: 1 | -1) => {
    const el = row.current!;
    const [a, b] = el.children as unknown as HTMLElement[];
    const one = a && b ? Math.abs(b.offsetLeft - a.offsetLeft) : el.clientWidth;
    const rtl = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
    el.scrollBy({ left: way * rtl * one * Math.max(1, (seen?.last ?? 0) - (seen?.first ?? 0)), behavior: moves(el) ? 'smooth' : 'auto' });
  };
  const keys = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    by((e.key === 'ArrowRight') === (getComputedStyle(e.currentTarget).direction !== 'rtl') ? 1 : -1);
  };
  const Heading = `h${level}` as const;
  const more = !loading && seen !== undefined && !(seen.start && seen.end);
  const place = seen ? placeOf(seen.first, seen.last, count) : '';
  return (
    <section className="ds-carousel" aria-label={label} data-show={show} data-more={more || undefined} aria-busy={loading || undefined}>
      {(title || seeAll || more) && (
        <div className="ds-carousel-head">
          {title && <Heading className="ds-carousel-title">{title}</Heading>}
          {more && <span className="ds-carousel-place" aria-hidden="true">{place}</span>}
          {seeAll && <Link href={seeAll.href} standalone>{seeAll.label}</Link>}
          {more && <span className="ds-carousel-arrows"><IconButton icon="previous" label={`Previous. Now ${place}`} disabled={seen.start} onPress={() => by(-1)} /><IconButton icon="forward" label={`Next. Now ${place}`} disabled={seen.end} onPress={() => by(1)} /></span>}
        </div>
      )}
      <ul ref={row} className="ds-carousel-row" role="list" aria-label={label} tabIndex={more ? 0 : undefined} onScroll={look} onKeyDown={keys}>
        {loading ? Array.from({ length: 5 }, (_, i) => <li key={i}><div className="ds-carousel-blank" /></li>) : things.map((x, i) => <li key={i}><div>{x}</div></li>)}
      </ul>
      {loading && <span className="ds-hidden" role="status">Loading</span>}
    </section>
  );
}
