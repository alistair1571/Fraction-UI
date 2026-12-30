'use client';
import { useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Input } from '../input/input.web';
import { FieldContext } from '../form-field/field-context';
import { Glide } from '../shared/glide.web';
import { moves } from '../shared/motion.web';
import { Shut } from '../shared/shut';
import { Say } from '../shared/suggest.web';
import './emoji-picker.css';
import { across, lately, load, rowsOf, search, toned, toneNames, type EmojiPickerProps, type Group, type Tone } from './emoji-picker.props';

const headHigh = 28;

export function EmojiPicker({ onPick, recent, tone = 0, onTone }: EmojiPickerProps) {
  const id = useId();
  const shut = useContext(Shut);
  const grid = useRef<HTMLDivElement>(null);
  const [all, setAll] = useState<Group[]>();
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [named, setNamed] = useState('');
  const [view, setView] = useState({ top: 0, wide: 320, high: 220 });
  const [at, setAt] = useState(0);
  const focus = useRef(false);
  const fetch = () => { setFailed(false); load().then(setAll, () => setFailed(true)); };
  useEffect(fetch, []);
  // Those used lately are decided once, or the grid would move under the pointer.
  const [first] = useState(recent);
  const groups = useMemo<Group[]>(() => {
    if (!all) return [];
    if (query.trim()) return [{ name: 'Found', items: search(all, query) }];
    const used = lately(all, first);
    return [...(used.length ? [{ name: 'Used lately', items: used }] : []), ...all];
  }, [all, query, first]);
  const rows = useMemo(() => rowsOf(groups), [groups]);
  const items = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const side = view.wide / across;
  const tops = useMemo(() => { let y = 0; return rows.map((r) => { const top = y; y += 'head' in r ? headHigh : side; return top; }); }, [rows, side]);
  const high = rows.length ? tops.at(-1)! + ('head' in rows.at(-1)! ? headHigh : side) : 0;
  const now = Math.max(0, tops.findLastIndex((y) => y <= view.top + headHigh));
  const group = view.top > 0 && view.top + view.high >= high - 2 ? groups.length - 1 : rows[now]?.group ?? 0;

  useLayoutEffect(() => {
    const el = grid.current!;
    const measure = () => setView((was) => ({ ...was, wide: el.clientWidth || 320, high: el.clientHeight || 220 }));
    measure();
    const watch = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    watch?.observe(el);
    return () => watch?.disconnect();
  }, []);
  // The one that has just been reached by a key is drawn first, and focused then.
  useLayoutEffect(() => { if (focus.current) { focus.current = false; grid.current!.querySelector<HTMLElement>(`[data-i="${at}"]`)?.focus({ preventScroll: true }); } });
  const reach = (to: number) => {
    const i = Math.max(0, Math.min(items.length - 1, to));
    const r = rows.findIndex((x) => 'cells' in x && i >= x.from && i < x.from + x.cells.length);
    if (r < 0) return;
    const el = grid.current!;
    const y = tops[r]!;
    if (y - headHigh < el.scrollTop) el.scrollTop = y - headHigh; else if (y + side > el.scrollTop + el.clientHeight) el.scrollTop = y + side - el.clientHeight;
    setView((was) => ({ ...was, top: el.scrollTop }));
    focus.current = true;
    setAt(i);
  };
  const pick = (i: number) => { const e = items[i]; if (!e) return; onPick(toned(e, tone)); shut(); };
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: across, ArrowUp: -across }[e.key];
    if (step) {
      e.preventDefault();
      if (step < -1 && at < across) { document.getElementById(`${id}-find`)?.querySelector('input')?.focus(); return; }
      reach(at + step);
    } else if (e.key === 'Home') { e.preventDefault(); reach(at - (at % across)); } else if (e.key === 'End') { e.preventDefault(); reach(at - (at % across) + across - 1); }
  };
  const jump = (g: number) => { const r = rows.findIndex((x) => 'head' in x && x.group === g); grid.current!.scrollTo({ top: tops[r]!, behavior: moves(grid.current!) ? 'smooth' : 'auto' }); };
  const found = query.trim() ? items.length : undefined;
  return (
    <div className="ds-emoji">
      <FieldContext.Provider value={null}><div id={`${id}-find`} onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); reach(0); } if (e.key === 'Enter' && query.trim()) { e.preventDefault(); pick(0); } }}><Input type="search" label="Find an emoji" placeholder="Find an emoji" value={query} onChange={(x) => { setQuery(x); setAt(0); if (grid.current) grid.current.scrollTop = 0; setView((was) => ({ ...was, top: 0 })); }} /></div></FieldContext.Provider>
      <div className="ds-emoji-tabs" role="group" aria-label="Groups" data-off={found !== undefined || undefined}>
        <Glide on="[aria-current]" />
        {found === undefined && groups.map((g, i) => <button key={g.name} type="button" aria-label={g.name} title={g.name} aria-current={i === group || undefined} onClick={() => jump(i)}><span aria-hidden="true">{g.name === 'Used lately' ? '🕘' : g.items[0]!.emoji}</span></button>)}
        {found !== undefined && <span className="ds-emoji-found">{found ? `${found} found` : ''}</span>}
      </div>
      <div ref={grid} className="ds-emoji-grid" role={items.length ? 'grid' : undefined} aria-label={items.length ? 'Emoji' : undefined} aria-rowcount={items.length ? rows.length : undefined} onScroll={(e) => setView((was) => ({ ...was, top: e.currentTarget.scrollTop }))} onKeyDown={keys}>
        {!all && !failed && <div className="ds-emoji-wait" aria-busy="true">{Array.from({ length: across * 5 }, (_, i) => <i key={i} />)}</div>}
        {failed && <p className="ds-emoji-none">The emoji could not be loaded. <button type="button" onClick={fetch}>Try again</button></p>}
        {found === 0 && all && <p className="ds-emoji-none">No emoji for “{query.trim()}”</p>}
        {items.length > 0 && <div role="presentation" style={{ height: high }}>
          {rows.map((r, i) => {
            const y = tops[i]!;
            if (y > view.top + view.high + 3 * side || y < view.top - 4 * side) return null;
            if ('head' in r) return found === undefined ? <div key={r.head} className="ds-emoji-head" role="row" aria-rowindex={i + 1} style={{ top: y }}><span role="columnheader">{r.head}</span></div> : null;
            return (
              <div key={r.from} className="ds-emoji-row" role="row" aria-rowindex={i + 1} style={{ top: found === undefined ? y : y - headHigh, height: side }}>
                {r.cells.map((e, k) => (
                  <button key={k} type="button" role="gridcell" data-i={r.from + k} tabIndex={r.from + k === at ? 0 : -1} aria-label={e.name} onClick={() => pick(r.from + k)} onPointerEnter={() => setNamed(e.name)} onFocus={() => { setNamed(e.name); setAt(r.from + k); }}>{toned(e, tone)}</button>
                ))}
              </div>
            );
          })}
        </div>}
      </div>
      <div className="ds-emoji-end">
        <span className="ds-emoji-name" aria-hidden="true">{named || 'Point at one'}</span>
        {onTone && <span className="ds-emoji-tones" role="radiogroup" aria-label="Skin tone" onKeyDown={(e) => { const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!step) return; e.preventDefault(); const to = ((tone + step + 6) % 6) as Tone; onTone(to); e.currentTarget.querySelectorAll('button')[to]?.focus(); }}>
          {toneNames.map((name, i) => <button key={name} type="button" role="radio" aria-checked={i === tone} aria-label={name} tabIndex={i === tone ? 0 : -1} onClick={() => onTone(i as Tone)}>{i ? `✋${String.fromCodePoint(0x1f3fa + i)}` : '✋'}</button>)}
        </span>}
      </div>
      <Say words={found === undefined ? '' : found ? `${found} found` : `No emoji for ${query.trim()}`} />
    </div>
  );
}
