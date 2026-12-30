import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { IconButton } from '../icon-button/icon-button.web';
import { Skeleton } from '../skeleton/skeleton.web';
import { nothing, type Hue } from './chart-base';
import './chart.css';
import { moves, play, timing } from './motion.web';
import { useTween } from './tween';

export interface Figures { heads: string[]; rows: string[][] }
interface BoxProps { label: string; summary: string; loading?: boolean; empty?: string; /** What stands before the way to its figures. */ beside?: ReactNode; /** Stands there with or without figures. */ control?: ReactNode; /** New figures are on their way, so the old ones step back. */ muted?: boolean; /** What stays of the drawing when there are no figures. */ bare?: ReactNode; /** There are no figures to draw. */ none: boolean; /** How high the drawing is, so what stands in for it takes the same room. */ high: number; figures: () => Figures; children: ReactNode }

/** The frame around every chart: its name, the way to its figures, and what is there when nothing can be drawn. */
export function ChartBox({ label, summary, loading, empty = nothing, none, high, figures, beside, control, muted, bare, children }: BoxProps) {
  const id = useId();
  const body = useRef<HTMLDivElement>(null);
  const [table, setTable] = useState<number>();
  const swapped = useRef(false);
  const drawn = !loading && !none;
  const swap = () => { swapped.current = true; setTable((was) => (was === undefined ? body.current!.offsetHeight : undefined)); };
  const asTable = drawn && table !== undefined;
  const at = asTable ? figures() : undefined;
  return (
    <figure className="ds-chart" aria-labelledby={`${id}-name`}>
      <div className="ds-chart-head">
        <span className="ds-chart-name" id={`${id}-name`}>{label}</span>
        {control && <div className="ds-chart-control">{control}</div>}
        {drawn && !asTable && beside}
        {drawn && <IconButton icon="table" size="sm" label="Show as a table" selected={asTable} onPress={swap} />}
      </div>
      {drawn && <p className="ds-hidden">{summary}</p>}
      <div ref={body} className="ds-chart-body" key={asTable ? 'table' : 'drawing'} data-swapped={swapped.current || undefined} data-muted={muted || undefined} aria-busy={muted || undefined}>
        {loading ? <div className="ds-chart-wait" style={{ height: high }}><Skeleton label={`Loading ${label}`} shape="text" count={1} /></div>
          : none ? <div className="ds-chart-none">{bare}<p className="ds-chart-empty" style={{ height: high }}>{empty}</p></div>
          : at ? (
            <div className="ds-chart-table" style={{ height: Math.max(table!, 160) }} tabIndex={0} role="region" aria-label={`${label}, every figure`}>
              <table>
                <thead><tr>{at.heads.map((h, i) => (h ? <th key={i} scope="col">{h}</th> : <td key={i} />))}</tr></thead>
                <tbody>{at.rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j ? <td key={j}>{c}</td> : <th key={j} scope="row">{c}</th>))}</tr>)}</tbody>
              </table>
            </div>
          ) : children}
      </div>
    </figure>
  );
}

/** How wide a box is, and how large its type is beside the usual 12. 0 until it is on a page. */
export function useWide(ref: RefObject<HTMLElement | null>): { wide: number; type: number } {
  const [size, setSize] = useState({ wide: 0, type: 1 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const look = () => { const wide = el.clientWidth || 600, type = (parseFloat(getComputedStyle(el).fontSize) || 12) / 12; setSize((was) => (was.wide === wide && was.type === type ? was : { wide, type })); };
    look();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(look);
    watch.observe(el);
    return () => watch.disconnect();
  }, [ref]);
  return size;
}

/** Numbers that move with the token for things that move. Where people asked for less motion, the new drawing fades in. */
export function useShape(ref: RefObject<HTMLElement | null>, to: number[], how: 'move' | 'moveSlow' = 'move'): number[] {
  return useTween(to, () => {
    const el = ref.current;
    if (!el || typeof requestAnimationFrame === 'undefined') return { ms: 0, curve: [0, 0, 1, 1] };
    const { ms, curve } = timing(el, how === 'moveSlow' ? 'move-slow' : how);
    if (!ms && el.firstElementChild) play(el.firstElementChild, [{ opacity: 0 }, { opacity: 1 }], 'effect');
    const four = curve.match(/-?[\d.]+/g)?.map(Number) ?? [];
    return { ms, curve: four.length === 4 ? four as [number, number, number, number] : [0.2, 0, 0, 1] };
  });
}

/** For charts made of boxes, which move by themselves. Where people asked for less motion, the new amounts fade in. */
export function useSoft(ref: RefObject<HTMLElement | null>, key: string) {
  const was = useRef(key);
  useLayoutEffect(() => {
    if (was.current === key) return;
    was.current = key;
    const el = ref.current;
    if (el && !moves(el)) play(el, [{ opacity: 0 }, { opacity: 1 }], 'effect');
  }, [ref, key]);
}

const onward: Record<string, number | undefined> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 };
interface StopsProps { count: number; at: number | undefined; onAt: (at: number | undefined) => void; label: string; name: (i: number) => string; /** Where the keys begin. */ start?: number; keys?: Record<string, number | undefined>; onPress?: ((i: number) => void) | undefined; /** Where a key leads, when that is more than one forward or back. */ go?: (key: string, on: number) => number | undefined; onEscape?: () => void }
/**
 * One stop for the Tab key, with the arrow keys to move from figure to figure. The box reads out the one it is on.
 * With onPress each figure is a button instead, and still only one of them is a stop.
 */
export function useStops({ count, at, onAt, label, name, start = count - 1, keys = onward, onPress, go, onEscape }: StopsProps) {
  const last = count - 1;
  const on = Math.min(at ?? start, last);
  const box = {
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (e.key === 'Escape' && (onEscape || at !== undefined)) { onEscape?.(); onAt(undefined); return; }
      const by = keys[e.key], led = go?.(e.key, on);
      // The first press reads the figure it starts on.
      const to = e.key === 'Home' ? 0 : e.key === 'End' ? last : led !== undefined ? led : by === undefined ? undefined : at === undefined && !onPress ? on : on + by;
      if (to === undefined) return;
      e.preventDefault();
      const next = Math.max(0, Math.min(last, to));
      onAt(next);
      if (onPress) e.currentTarget.querySelector<HTMLElement>(`[data-stop='${next}']`)?.focus({ preventScroll: true });
    },
    onBlur: (e: FocusEvent<HTMLElement>) => { if (!e.currentTarget.contains(e.relatedTarget)) onAt(undefined); },
    ...(onPress ? { role: 'group', 'aria-label': label } : { role: 'slider', tabIndex: 0, 'aria-label': label, 'aria-valuemin': 1, 'aria-valuemax': count, 'aria-valuenow': on + 1, 'aria-valuetext': name(on) }),
  };
  const stop = (i: number) => (onPress ? { type: 'button' as const, 'data-stop': i, tabIndex: i === on ? 0 : -1, 'aria-label': name(i), onClick: () => onPress(i), onFocus: (e: FocusEvent<HTMLElement>) => { if (e.currentTarget.matches(':focus-visible')) onAt(i); } } : {});
  return { box, stop };
}

/** A small panel that glides beside what is pointed at, and stays inside the chart. What it says is also in the name of the stop. */
export function Tip({ x, y, on, children }: { x: number; y: number; on: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  useLayoutEffect(() => {
    const el = ref.current!;
    if (!on) { seen.current = false; return; }
    const room = el.parentElement!.clientWidth, wide = el.offsetWidth, gap = 12;
    // It comes where it is needed, and glides only from one place to the next.
    if (!seen.current) el.style.transition = 'none';
    el.style.transform = `translate(${Math.round(Math.max(0, x + gap + wide > room ? x - wide - gap : x + gap))}px, ${Math.round(y)}px)`;
    if (!seen.current) { void el.offsetWidth; el.style.transition = ''; }
    seen.current = true;
  });
  return <div ref={ref} className="ds-chart-tip" data-on={on || undefined} aria-hidden="true">{children}</div>;
}

export interface KeyItem { name: string; hue: Hue; shown?: string; off?: boolean; dash?: boolean }
/** The names of the colours. With onToggle a name puts its line away and brings it back. */
export function Key({ items, as = 'block', on, onPoint, onToggle }: { items: KeyItem[]; as?: 'block' | 'line'; on?: number | undefined; onPoint?: (i: number | undefined) => void; onToggle?: (i: number) => void }) {
  return (
    <ul className="ds-chart-key" role="list" onPointerLeave={() => onPoint?.(undefined)}>
      {items.map((x, i) => {
        const inside = <><i className="ds-chart-mark" data-as={as} data-dash={x.dash || undefined} />{x.name}{x.shown !== undefined && <b>{x.shown}</b>}</>;
        const one = { className: 'ds-chart-key-one', 'data-hue': x.hue, 'data-dim': on !== undefined && on !== i ? true : undefined, onPointerEnter: () => onPoint?.(i) };
        return <li key={x.name}>{onToggle ? <button type="button" {...one} aria-pressed={!x.off} onClick={() => onToggle(i)}>{inside}</button> : <span {...one}>{inside}</span>}</li>;
      })}
    </ul>
  );
}
export const vars = (v: Record<`--ds-${string}`, string | number>) => v as CSSProperties;
