'use client';
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { Glyph } from '../icon/icon.web';
import { Fold } from '../shared/fold.web';
import { moves } from '../shared/motion.web';
import './table-of-contents.css';
import type { TableOfContentsProps } from './table-of-contents.props';

/** What the headings scroll in: the page, or a box on it. */
function scrollerOf(el: Element): HTMLElement {
  for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) if (/auto|scroll/.test(getComputedStyle(up).overflowY)) return up;
  return document.documentElement;
}
type Lines = new (o: { source: Element; axis: 'block' }) => AnimationTimeline;

export function TableOfContents({ items, label = 'On this page', offset = 0 }: TableOfContentsProps) {
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const nav = useRef<HTMLElement>(null);
  const [now, setNow] = useState(items[0]?.id);
  const [open, setOpen] = useState(false);
  const every = items.flatMap((x) => [x, ...(x.under ?? [])]);
  const ids = every.map((x) => x.id).join(' ');
  const at = every.find((x) => x.id === now);
  const part = items.find((x) => x.id === now || x.under?.some((u) => u.id === now));

  // The heading being read is the last one that has passed the top third. The browser says when one passes, so nothing runs on each scroll.
  useEffect(() => {
    const heads = ids.split(' ').map((x) => document.getElementById(x)).filter((x) => x !== null);
    if (!heads.length || typeof IntersectionObserver === 'undefined') return;
    const box = scrollerOf(heads[0]!);
    const root = box === document.documentElement ? null : box;
    const look = () => {
      const top = root ? root.getBoundingClientRect().top : 0;
      const line = top + offset + (root ? root.clientHeight : innerHeight) * 0.3;
      const end = box.scrollTop > 0 && box.scrollTop + box.clientHeight >= box.scrollHeight - 2;
      setNow((end ? heads.at(-1)! : heads.findLast((h) => h.getBoundingClientRect().top <= line) ?? heads[0]!).id);
    };
    for (const h of heads) h.style.scrollMarginTop = `calc(${offset}px + 1.5rem)`;
    const watch = new IntersectionObserver(look, { root, rootMargin: `${-offset}px 0px -70% 0px`, threshold: [0, 1] });
    heads.forEach((h) => watch.observe(h));
    const from = root ?? document;
    from.addEventListener('scrollend', look);
    return () => { watch.disconnect(); from.removeEventListener('scrollend', look); for (const h of heads) h.style.removeProperty('scroll-margin-top'); };
  }, [ids, offset]);

  // The dark part of the line is tied to the scroll by the browser. Where it cannot be, it moves when the heading changes.
  useLayoutEffect(() => {
    const el = list.current!;
    const heads = ids.split(' ').map((x) => document.getElementById(x));
    const first = heads.find(Boolean);
    const Timeline = (window as { ScrollTimeline?: Lines }).ScrollTimeline;
    let runs: Animation[] = [];
    const place = (x: string) => {
      const a = el.querySelector<HTMLElement>(`[data-to="${CSS.escape(x)}"]`);
      if (!a?.offsetHeight) return;
      let y = 0;
      for (let up: HTMLElement | null = a; up && up !== el; up = up.offsetParent as HTMLElement | null) y += up.offsetTop;
      return { y, h: a.offsetHeight };
    };
    const draw = () => {
      runs.forEach((r) => r.cancel());
      runs = [];
      const here = place(now ?? '');
      if (here) { mark.current!.style.transform = `translateY(${here.y}px)`; mark.current!.style.height = `${here.h}px`; }
      if (!first || !Timeline || !mark.current!.animate) return;
      const box = scrollerOf(first);
      const most = box.scrollHeight - box.clientHeight;
      if (most <= 0) return;
      const timeline = new Timeline({ source: box, axis: 'block' });
      const over = { timeline, fill: 'both' as const };
      runs.push(fill.current!.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], over));
      const top = box === document.documentElement ? 0 : box.getBoundingClientRect().top;
      const line = offset + box.clientHeight * 0.3;
      const stops = heads.flatMap((h) => { const p = h && place(h.id); return p ? [{ ...p, s: Math.max(0, Math.min(1, (h.getBoundingClientRect().top - top + box.scrollTop - line) / most)) }] : []; });
      if (stops.length < 2) return;
      stops[0]!.s = 0;
      const near = Math.min(0.5, 140 / most);
      const frames: Keyframe[] = [];
      stops.forEach((p, i) => {
        const next = stops[i + 1];
        const rest = { transform: `translateY(${p.y}px)`, height: `${p.h}px` };
        frames.push({ ...rest, offset: p.s });
        if (!next || next.s <= p.s) return;
        const leave = Math.max(p.s, next.s - near);
        // It stretches to the next one, and then lets go of the last.
        frames.push({ ...rest, offset: leave }, { transform: `translateY(${p.y}px)`, height: `${next.y + next.h - p.y}px`, offset: (leave + next.s) / 2 });
      });
      const end = stops.at(-1)!;
      frames.push({ transform: `translateY(${end.y}px)`, height: `${end.h}px`, offset: 1 });
      runs.push(mark.current!.animate(frames, over));
    };
    draw();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(draw);
    watch.observe(el);
    if (first) watch.observe(scrollerOf(first) === document.documentElement ? document.body : first.parentElement!);
    return () => { watch.disconnect(); runs.forEach((r) => r.cancel()); };
  }, [ids, now, offset]);

  const press = (e: MouseEvent, to: string) => {
    const head = document.getElementById(to);
    if (!head || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setOpen(false);
    history.pushState(history.state, '', `#${to}`);
    head.scrollIntoView({ behavior: moves(head) ? 'smooth' : 'auto', block: 'start' });
    if (!head.hasAttribute('tabindex')) { head.tabIndex = -1; head.style.outline = '0'; }
    head.focus({ preventScroll: true });
  };
  const read = part ? items.indexOf(part) : 0;
  const link = (x: { id: string; label: string }) => <a className="ds-toc-link" data-to={x.id} href={`#${x.id}`} aria-current={x.id === now ? 'location' : undefined} onClick={(e) => press(e, x.id)}>{x.label}</a>;
  return (
    <nav ref={nav} className="ds-toc" aria-label={label} style={{ '--ds-top': `${offset}px` } as CSSProperties} data-open={open || undefined} onKeyDown={(e) => { if (open && e.key === 'Escape') { e.stopPropagation(); setOpen(false); nav.current?.querySelector('button')?.focus(); } }}>
      <button className="ds-toc-bar" type="button" aria-expanded={open} aria-controls={`${id}-list`} onClick={() => setOpen(!open)}>
        <span className="ds-toc-now"><span className="ds-hidden">{`${label}. `}</span><span key={at?.id}>{at?.label}</span></span>
        <Glyph name="expand" />
        <span ref={fill} className="ds-toc-fill" />
      </button>
      <p className="ds-toc-title" aria-hidden="true">{label}</p>
      <div className="ds-toc-room" id={`${id}-list`}>
        <ul ref={list} className="ds-toc-list">
          <li className="ds-toc-line" role="presentation" aria-hidden="true"><span ref={mark} className="ds-toc-mark" /></li>
          {items.map((x, i) => (
            <li key={x.id} data-read={i < read || undefined}>
              {link(x)}
              {x.under && <Fold open={x === part}><ul className="ds-toc-under">{x.under.map((u) => <li key={u.id}>{link(u)}</li>)}</ul></Fold>}
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
