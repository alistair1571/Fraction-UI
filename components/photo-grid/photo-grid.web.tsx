'use client';
import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { Glyph } from '../icon/icon.web';
import { Lightbox } from '../lightbox/lightbox.web';
import { useMoves } from '../shared/motion.web';
import { rowsOf } from '../shared/photo';
import { Picture } from '../shared/picture.web';
import './photo-grid.css';
import { sweep, tallAt, type PhotoGridProps } from './photo-grid.props';

export function PhotoGrid({ label, pictures, most, opens = true, chosen = [], onChoose }: PhotoGridProps) {
  const list = useRef<HTMLUListElement>(null);
  const [size, setSize] = useState<{ wide: number; gap: number }>();
  const [open, setOpen] = useState<string | null>(null);
  const shown = most !== undefined && most < pictures.length ? pictures.slice(0, most) : pictures;
  const rest = pictures.length - shown.length;
  useLayoutEffect(() => {
    const el = list.current!;
    const read = () => { const wide = el.clientWidth, gap = parseFloat(getComputedStyle(el).columnGap) || 0; if (wide) setSize((was) => (was?.wide === wide && was.gap === gap ? was : { wide, gap })); };
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  // Until the width is known, and on a server, the browser fills the rows itself.
  const places = size ? rowsOf(shown, size.wide, tallAt(size.wide), size.gap).flat() : undefined;
  // Taking one away slides the others into their new rows.
  useMoves(list, { of: ':scope > li', way: 'pop' });

  const ids = shown.map((p) => p.id);
  const drag = useRef<{ from: number; was: string[]; moved: boolean } | undefined>(undefined);
  const at = (e: PointerEvent) => { const li = document.elementFromPoint?.(e.clientX, e.clientY)?.closest('li'); return li && li.parentElement === list.current ? [...list.current!.children].indexOf(li) : -1; };
  const start = (e: PointerEvent) => { const from = at(e); if (onChoose && !e.button && from >= 0) drag.current = { from, was: chosen, moved: false }; };
  const move = (e: PointerEvent) => {
    const d = drag.current, to = d ? at(e) : -1;
    if (!d || to < 0 || (to === d.from && !d.moved)) return;
    if (!d.moved) { d.moved = true; list.current!.setPointerCapture?.(e.pointerId); }
    const next = sweep(ids, d.was, d.from, to);
    if (next.join() !== chosen.join()) onChoose!(next);
  };
  const press = (id: string) => {
    if (drag.current?.moved) { drag.current = undefined; return; }
    drag.current = undefined;
    if (onChoose) onChoose(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id]);
    else if (opens) setOpen(id);
  };
  return (
    <>
      <ul ref={list} className="ds-photos" role="list" aria-label={label} data-choosing={onChoose ? '' : undefined} data-some={chosen.length ? '' : undefined} onPointerDown={start} onPointerMove={move} onPointerCancel={() => { drag.current = undefined; }}>
        {shown.map((p, i) => {
          const last = rest > 0 && i === shown.length - 1;
          const on = chosen.includes(p.id);
          const place = places?.[i];
          const inside = (
            <>
              <span className="ds-photo-frame"><Picture src={p.src} alt={p.alt} /></span>
              {last && !onChoose ? <span className="ds-photo-more">{`+${rest}`}<span className="ds-hidden"> more</span></span> : p.caption && <span className="ds-photo-caption">{p.caption}</span>}
              {onChoose && <span className="ds-photo-tick"><Glyph name="check" size="sm" /></span>}
            </>
          );
          return (
            <li key={p.id} style={place ? { width: place.width, height: place.height } : { flexGrow: p.width / p.height, width: `${(p.width / p.height) * 9}rem`, aspectRatio: p.width / p.height }}>
              {onChoose || opens ? <button type="button" className="ds-photo" aria-pressed={onChoose ? on : undefined} onClick={() => press(p.id)}>{inside}</button> : <span className="ds-photo">{inside}</span>}
            </li>
          );
        })}
      </ul>
      {opens && !onChoose && <Lightbox pictures={pictures} open={open} onOpen={setOpen} />}
    </>
  );
}
