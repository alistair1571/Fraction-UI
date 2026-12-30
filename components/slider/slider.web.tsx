'use client';
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { moves, timing } from '../shared/motion.web';
import { useTween } from '../shared/tween';
import { bend, nearness, stretch } from './feel';
import { Head, Hint } from './head.web';
import { Ruler } from './ruler.web';
import { moveTo, nearest, same, snap } from './slide';
import { columnsOf } from './spread';
import './slider.css';
import type { Amount, AnySlider, SliderProps } from './slider.props';
import { Whole } from './whole.web';

export function Slider(props: SliderProps) {
  const p = props as AnySlider;
  if (p.look === 'ruler' && !Array.isArray(p.value)) return <Ruler {...p} />;
  return p.whole && Array.isArray(p.value) ? <Whole {...p} value={p.value} /> : <Line {...p} />;
}
const four = (curve: string) => { const n = curve.match(/-?[\d.]+/g)?.map(Number) ?? []; return (n.length === 4 ? n : [0.2, 0, 0, 1]) as [number, number, number, number]; };
const clearly = (el: Element) => { try { return el.matches(':focus-visible'); } catch { return false; } };

function Line({ label, value, onChange, onEnd, min = 0, max = 100, step = 1, show = String, spread, hint, lens: wanted, disabled }: AnySlider) {
  const id = useId();
  const line = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const handles = useRef<(HTMLSpanElement | null)[]>([]);
  const drag = useRef<{ which: 0 | 1; from: Amount } | null>(null);
  const now = useRef(value);
  const [held, setHeld] = useState<0 | 1>();
  const [keyed, setKeyed] = useState<0 | 1>();
  /** Where the hand is, from 0 to 1. Only a lens needs it, as it would show the handle jumping from step to step. */
  const [hand, setHand] = useState(0);
  useEffect(() => { now.current = value; });
  const range = Array.isArray(value);
  const both = range ? value : [value];
  const share = (n: number) => (max > min ? (Math.min(max, Math.max(min, n)) - min) / (max - min) : 0);
  const rtl = () => getComputedStyle(line.current!).direction === 'rtl';

  const lens = !!wanted && !!spread;
  const near = held ?? keyed;
  const last = useRef(0);
  if (near !== undefined) last.current = held === undefined ? share(both[near] ?? both[0]!) : hand;
  const time = (how: boolean) => () => { const t = line.current && how ? timing(line.current, 'move-fast') : undefined; return { ms: t?.ms ?? 0, curve: four(t?.curve ?? '') }; };
  // With less motion there is no lens at all, and the amount above says the same.
  const [open = 0] = useTween([lens && near !== undefined && !disabled && (!line.current || moves(line.current)) ? 1 : 0], time(true));
  const [glided = 0] = useTween([last.current], time(held === undefined));
  const middle = held === undefined ? glided : hand;
  const seen = (n: number) => bend(n, middle, open);
  const place = (i: number) => (open && i === near ? middle : seen(share(both[i]!))) * 100;

  /** Past its end the line follows the hand a little. met is the other handle of a range, which gives with it. */
  const give = (by: number, met?: 0 | 1) => {
    const el = bar.current!;
    if (by && !moves(el)) return;
    const wide = el.offsetWidth || 1;
    el.style.transformOrigin = by > 0 ? '0 50%' : '100% 50%';
    el.style.transform = by && met === undefined ? `scale(${1 + Math.abs(by) / wide}, ${1 - Math.abs(by) / 36})` : '';
    handles.current.forEach((h, i) => {
      if (!h) return;
      const at = both[i] === undefined ? 0 : rtl() ? 1 - share(both[i]) : share(both[i]);
      h.style.translate = by ? `${met !== undefined ? by / 3 : by * (by > 0 ? at : 1 - at)}px` : '';
    });
  };
  const set = (which: 0 | 1, n: number) => {
    const next = moveTo(now.current, which, snap(n, min, max, step));
    if (same(next, now.current)) return false;
    now.current = next;
    onChange(next);
    return true;
  };
  const under = (e: PointerEvent) => {
    const at = line.current!.getBoundingClientRect();
    const part = at.width ? (e.clientX - at.left) / at.width : 0;
    return rtl() ? 1 - part : part;
  };
  const amount = (part: number) => min + part * (max - min);
  const follow = (which: 0 | 1, part: number) => {
    const other = Array.isArray(now.current) ? share(now.current[which ? 0 : 1]) : undefined;
    setHand(Math.min(which === 0 && other !== undefined ? other : 1, Math.max(which === 1 && other !== undefined ? other : 0, part)));
  };
  const down = (e: PointerEvent) => {
    if (disabled || e.button !== 0) return;
    const on = handles.current.findIndex((h) => h?.contains(e.target as Node));
    const part = under(e);
    const which = (on >= 0 && !(range && value[0] === value[1]) ? on : nearest(now.current, amount(part))) as 0 | 1;
    drag.current = { which, from: now.current };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    handles.current[which]?.focus({ preventScroll: true });
    // A press on the line moves there at once. A handle waits until it is dragged.
    if (on < 0) set(which, amount(part));
    if (lens) { follow(which, part); setHeld(which); }
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const part = under(e);
    setHeld(d.which);
    if (lens) follow(d.which, part);
    set(d.which, amount(part));
    const wide = line.current!.offsetWidth * (rtl() ? -1 : 1);
    const pair = now.current;
    const other = d.which ? 0 : 1;
    // Against the other handle, unless that one is at the end itself.
    const met = Array.isArray(pair) && pair[0] === pair[1] && (d.which ? share(pair[0]) > 0 && part < share(pair[0]) : share(pair[0]) < 1 && part > share(pair[0]));
    if (met) give(stretch((part - share(pair[0])) * wide), other);
    else give(part < 0 ? stretch(part * wide) : part > 1 ? stretch((part - 1) * wide) : 0);
  };
  const up = () => {
    const was = drag.current;
    drag.current = null;
    setHeld(undefined);
    if (!was) return;
    give(0);
    if (!same(was.from, now.current)) onEnd?.(now.current);
  };
  const keys = (e: KeyboardEvent, which: 0 | 1) => {
    const at = Array.isArray(now.current) ? now.current[which] : now.current;
    const back = rtl() ? 1 : -1;
    const to = { ArrowLeft: at + back * step, ArrowRight: at - back * step, ArrowDown: at - step, ArrowUp: at + step, PageDown: at - 10 * step, PageUp: at + 10 * step, Home: min, End: max }[e.key];
    if (to === undefined || disabled) return;
    e.preventDefault();
    if (lens) setKeyed(which);
    if (set(which, to)) { onEnd?.(now.current); return; }
    // There is no more that way, and the line says so.
    if (to >= min && to <= max && !Array.isArray(now.current)) return;
    const met = to >= min && to <= max ? ((which ? 0 : 1) as 0 | 1) : undefined;
    if (e.key === 'Home' || e.key === 'End') return;
    give(4 * Math.sign(to - at) * -back, met);
    setTimeout(() => { if (bar.current && !drag.current) give(0); }, 110);
  };
  const low = range ? place(0) : 0;
  const high = place(both.length - 1);
  const columns = spread && columnsOf(spread, range ? share(both[0]!) * 100 : 0, share(both.at(-1)!) * 100);
  return (
    <div className="ds-slider" role={range ? 'group' : undefined} aria-label={range ? label : undefined} data-off={disabled || undefined}>
      <Head id={id} label={label} values={both} show={show} still={held !== undefined} />
      <div className="ds-slider-area" data-spread={spread ? true : undefined} data-lens={lens ? (open ? 'open' : 'shut') : undefined} data-held={held === undefined ? undefined : true} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div ref={line} className="ds-slider-line" style={{ '--ds-low': `${low}%`, '--ds-high': `${high}%` } as CSSProperties}>
          {columns && (
            <span className="ds-slider-spread" aria-hidden="true">
              {columns.map((c, i) => {
                const from = seen(i / columns.length) * 100, wide = seen((i + 1) / columns.length) * 100 - from;
                return <i key={i} data-on={(c.on && !disabled) || undefined} style={{ height: `${c.high * 100}%`, ...(lens ? { insetInlineStart: `${from}%`, '--ds-wide': `${wide}%` } : {}) } as CSSProperties} />;
              })}
            </span>
          )}
          <span ref={bar} className="ds-slider-bar"><span className="ds-slider-fill" /></span>
          {both.map((n, i) => (
            <span
              key={i}
              ref={(el) => { handles.current[i] = el; }}
              className="ds-slider-handle"
              data-which={range && i === 0 ? 'low' : 'high'}
              data-held={held === i || undefined}
              role="slider"
              tabIndex={disabled ? -1 : 0}
              aria-label={range ? `${label}, ${i ? 'highest' : 'lowest'}` : undefined}
              aria-labelledby={range ? undefined : `${id}-label`}
              aria-describedby={hint ? `${id}-hint` : undefined}
              aria-valuemin={range && i === 1 ? both[0] : min}
              aria-valuemax={range && i === 0 ? both[1] : max}
              aria-valuenow={n}
              aria-valuetext={show(n)}
              aria-disabled={disabled || undefined}
              onFocus={(e) => { if (lens && !drag.current && clearly(e.currentTarget)) setKeyed(i as 0 | 1); }}
              onBlur={() => setKeyed(undefined)}
              onKeyDown={(e) => keys(e, i as 0 | 1)}
            />
          ))}
        </div>
      </div>
      {lens && (
        <div className="ds-slider-marks" aria-hidden="true">
          {[0, 0.25, 0.5, 0.75, 1].map((x) => {
            const n = snap(amount(x), min, max, step);
            const at = seen(share(n)) * 100, grown = nearness(share(n), middle, open);
            return <span key={x} data-near={grown > 0.45 || undefined} style={{ insetInlineStart: `${at}%`, '--ds-at': at / 100, scale: 1 + 0.45 * grown } as CSSProperties}>{show(n)}</span>;
          })}
        </div>
      )}
      <Hint id={id} hint={hint} says={!!spread} />
    </div>
  );
}
