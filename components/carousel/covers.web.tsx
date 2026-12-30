'use client';
import { Children, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { IconButton } from '../icon-button/icon-button.web';
import { Link } from '../link/link.web';
import { useCoast } from '../shared/coast';
import { useHand } from '../shared/hand.web';
import { moves, timing } from '../shared/motion.web';
import { calledOf, coverAt, coverFirst, placeOf, type CarouselProps } from './carousel.props';

const styleAt = (d: number, flat = false) => { const { x, z, turn, scale, opacity } = coverAt(d, flat); return { transform: `translateX(calc(${x.toFixed(4)} * var(--ds-cover))) translateZ(${z.toFixed(1)}px) rotateY(${turn.toFixed(2)}deg) scale(${scale.toFixed(3)})`, zIndex: 99 - Math.round(Math.abs(d) * 4), opacity }; };
/** What a cover says it is: from what it was given, or from its link, its picture or its words. */
const nameIn = (li: Element | undefined) => li?.querySelector('[aria-label]')?.getAttribute('aria-label') || li?.querySelector('img')?.alt || li?.textContent?.trim() || '';

export function Covers({ label, children, title, seeAll, level = 2, onShown, loading = false }: Omit<CarouselProps, 'show'>) {
  const row = useRef<HTMLUListElement>(null);
  const things = Children.toArray(children), count = things.length, last = Math.max(0, count - 1);
  const [first] = useState(() => coverFirst(count));
  const [at, setAt] = useState(first);
  const [name, setName] = useState('');
  const moved = useRef(false);
  const went = useRef(false);
  const place = (v: number) => { const flat = !moves(row.current!); [...row.current!.children].forEach((li, i) => Object.assign((li as HTMLElement).style, styleAt(i - v, flat))); const near = Math.round(Math.min(last, Math.max(0, v))); if (near !== at) { moved.current = true; setAt(near); } };
  const run = useCoast(first, (v) => { if (row.current && !loading) place(v); });
  useLayoutEffect(() => { if (!loading) run.set(Math.min(last, Math.max(0, run.at))); }, [count, loading]);
  useLayoutEffect(() => { setName(calledOf(things[at]) ?? nameIn(row.current!.children[at])); }, [at, children, loading]);
  const to = (n: number, times = 1) => run.to(Math.min(last, Math.max(0, n)), timing(row.current!, 'move').ms * times);
  const told = useRef(first);
  useEffect(() => { const t = setTimeout(() => { if (told.current !== at) { told.current = at; onShown?.(at); } }, 150); return () => clearTimeout(t); }, [at, onShown]);
  const from = useRef(0);
  const hand = useHand({
    late: true, off: loading || count < 2,
    down: () => { run.stop(); went.current = false; from.current = run.at; },
    move: (_, h) => { if (!h.far) return; went.current = true; run.set(Math.min(last + 0.35, Math.max(-0.35, from.current - h.dx / 120))); },
    up: (_, h) => { if (h.far) to(Math.round(run.at - h.vx * 1.6), 1.2); else if (run.at % 1) to(Math.round(run.at)); },
  });
  const keys = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    const n = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: last }[e.key];
    if (n === undefined) return;
    e.preventDefault();
    to(n);
  };
  const Heading = `h${level}` as const;
  const said = placeOf(at, at, count);
  return (
    <section className="ds-carousel" aria-label={label} data-show="covers" aria-busy={loading || undefined}>
      {(title || seeAll) && <div className="ds-carousel-head">{title && <Heading className="ds-carousel-title">{title}</Heading>}{seeAll && <Link href={seeAll.href} standalone>{seeAll.label}</Link>}</div>}
      <ul
        ref={row} className="ds-covers" role="list" aria-label={label} tabIndex={loading ? undefined : 0} onKeyDown={keys} {...hand} onDragStart={(e) => e.preventDefault()}
        // One at the side comes to the middle first. Only the middle one opens.
        onClickCapture={(e) => { const i = [...row.current!.children].findIndex((li) => li.contains(e.target as Node)); if (went.current) { went.current = false; e.preventDefault(); e.stopPropagation(); } else if (i >= 0 && i !== at) { e.preventDefault(); e.stopPropagation(); to(i); } }}
        onFocus={(e) => { if (e.target === e.currentTarget || !e.target.matches(':focus-visible')) return; const i = [...row.current!.children].findIndex((li) => li.contains(e.target)); if (i >= 0 && i !== at) to(i); }}
      >
        {loading ? Array.from({ length: 5 }, (_, i) => <li key={i} style={styleAt(i - 2)}><div className="ds-covers-blank" /></li>) : things.map((x, i) => <li key={i} style={styleAt(i - first)}>{x}</li>)}
      </ul>
      {!loading && <p className="ds-covers-name" aria-live="polite"><span key={name} data-came={moved.current || undefined}>{name}</span></p>}
      {!loading && count > 1 && <div className="ds-covers-foot"><IconButton icon="previous" label={`Previous. Now ${said}`} disabled={at <= 0} onPress={() => to(at - 1)} /><span className="ds-carousel-place" aria-hidden="true">{said}</span><IconButton icon="forward" label={`Next. Now ${said}`} disabled={at >= last} onPress={() => to(at + 1)} /></div>}
      {loading && <span className="ds-hidden" role="status">Loading</span>}
    </section>
  );
}
