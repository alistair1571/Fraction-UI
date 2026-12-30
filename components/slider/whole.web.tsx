import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useHand } from '../shared/hand.web';
import { carry } from './feel';
import { Head, Hint } from './head.web';
import { same, snap } from './slide';
import { columnsOf } from './spread';
import type { AnySlider } from './slider.props';

/** A range in a frame that can be picked up. The first and last parts are its ends, and the one between is all of it. */
export function Whole({ label, value, onChange, onEnd, min = 0, max = 100, step = 1, show = String, spread, hint, disabled }: AnySlider & { value: [number, number] }) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const parts = useRef<(HTMLSpanElement | null)[]>([]);
  const now = useRef(value);
  useEffect(() => { now.current = value; });
  /** Under a hand it lies between steps. */
  const [free, setFree] = useState<[number, number]>();
  const drag = useRef<{ part: 0 | 1 | 2; start: [number, number]; from: [number, number] } | null>(null);
  const [part, setPart] = useState<0 | 1 | 2>();
  const share = (n: number) => (max > min ? ((Math.min(max, Math.max(min, n)) - min) / (max - min)) * 100 : 0);
  const land = ([a, b]: [number, number], which: 0 | 1 | 2): [number, number] => {
    if (which === 0) return [Math.min(snap(a, min, max, step), b - step), b];
    if (which === 2) return [a, Math.max(snap(b, min, max, step), a + step)];
    const low = snap(a, min, max, step);
    return [low, Number((low + b - a).toFixed(6))];
  };
  const choose = (next: [number, number]) => { if (same(next, now.current)) return false; now.current = next; onChange(next); return true; };
  const rtl = () => getComputedStyle(box.current!).direction === 'rtl';
  const hand = useHand({
    off: disabled,
    down: (e) => {
      const r = box.current!.getBoundingClientRect();
      const x = (rtl() ? r.right - e.clientX : e.clientX - r.left) / (r.width || 1), at = min + x * (max - min);
      const from = now.current;
      const on = parts.current.findIndex((p) => p?.contains(e.target as Node));
      let which = (on < 0 ? 1 : on) as 0 | 1 | 2;
      // Outside the frame: all of it comes to where it was pressed.
      if (on < 0) { which = 1; choose(land(carry(now.current, 1, at - (now.current[1] - now.current[0]) / 2, min, max, step), 1)); }
      drag.current = { part: which, start: now.current, from };
      setPart(which);
      parts.current[which]?.focus({ preventScroll: true });
    },
    move: (_, h) => {
      const d = drag.current;
      if (!d || !h.far) return;
      const by = ((rtl() ? -h.dx : h.dx) / (box.current!.offsetWidth || 1)) * (max - min);
      const next = carry(d.start, d.part, d.start[d.part === 2 ? 1 : 0] + by, min, max, step);
      setFree(next);
      choose(land(next, d.part));
    },
    up: () => {
      const d = drag.current;
      drag.current = null;
      setFree(undefined);
      setPart(undefined);
      if (d && !same(d.from, now.current)) onEnd?.(now.current);
    },
  });
  const keys = (e: KeyboardEvent, which: 0 | 1 | 2) => {
    const at = now.current[which === 2 ? 1 : 0];
    const back = rtl() ? 1 : -1;
    const to = { ArrowLeft: at + back * step, ArrowRight: at - back * step, ArrowDown: at - step, ArrowUp: at + step, PageDown: at - 10 * step, PageUp: at + 10 * step, Home: min, End: max }[e.key];
    if (to === undefined || disabled) return;
    e.preventDefault();
    if (choose(land(carry(now.current, which, to, min, max, step), which))) onEnd?.(now.current);
  };
  const [low, high] = free ?? value;
  const long = value[1] - value[0];
  const stops = [
    { name: 'start', now: value[0], min, max: value[1] - step, says: show(value[0]) },
    { name: 'all of it', now: value[0], min, max: max - long, says: `${show(value[0])} to ${show(value[1])}` },
    { name: 'end', now: value[1], min: value[0] + step, max, says: show(value[1]) },
  ];
  return (
    <div className="ds-slider" role="group" aria-label={label} data-off={disabled || undefined}>
      <Head id={id} label={label} values={value} show={show} still={free !== undefined} />
      <div ref={box} className="ds-slider-window" data-spread={spread ? true : undefined} data-held={free ? part : undefined} {...hand}>
        {spread && <span className="ds-slider-spread" aria-hidden="true">{columnsOf(spread, share(value[0]), share(value[1])).map((c, i) => <i key={i} data-on={(c.on && !disabled) || undefined} style={{ height: `${c.high * 100}%` }} />)}</span>}
        <div className="ds-slider-frame" style={{ '--ds-low': `${share(low)}%`, '--ds-high': `${share(high)}%` } as CSSProperties}>
          {stops.map((s, i) => (
            <span
              key={s.name} ref={(el) => { parts.current[i] = el; }} className={i === 1 ? 'ds-slider-middle' : 'ds-slider-grip'} role="slider" tabIndex={disabled ? -1 : 0} aria-label={`${label}, ${s.name}`} aria-describedby={hint ? `${id}-hint` : undefined}
              aria-valuemin={s.min} aria-valuemax={s.max} aria-valuenow={s.now} aria-valuetext={s.says} aria-disabled={disabled || undefined} onKeyDown={(e) => keys(e, i as 0 | 1 | 2)}
            />
          ))}
        </div>
      </div>
      <Hint id={id} hint={hint} says={!!spread} />
    </div>
  );
}
