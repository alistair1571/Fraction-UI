import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useCoast } from '../shared/coast';
import { toRem, useHand } from '../shared/hand.web';
import { moves } from '../shared/motion.web';
import { gives, marksOf, runOn } from './feel';
import { Figure, Hint } from './head.web';
import { snap } from './slide';
import type { AnySlider } from './slider.props';

/** The mark stays in the middle and the scale moves under it. */
export function Ruler({ label, value: given, onChange, onEnd, min = 0, max = 100, step = 1, show = String, hint, disabled }: AnySlider) {
  const value = Array.isArray(given) ? given[0] : given;
  const id = useId();
  const view = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const last = Math.max(1, Math.round((max - min) / step));
  const at = (n: number) => Math.min(last, Math.max(0, (n - min) / step));
  const amount = (x: number) => snap(min + Math.round(Math.min(last, Math.max(0, x))) * step, min, max, step);
  const now = useRef(value);
  const from = useRef(value);
  /** A hand is on it, or it is still running on from one. Only then does moving mean choosing. */
  const [busy, setBusy] = useState(false);
  const chooses = useRef(false);
  const begun = useRef(0);
  const tapped = useRef(0);
  const [first] = useState(() => at(value));
  // Only the marks around the middle are drawn, a ruler of ten thousand steps being no heavier than one of fifty.
  const [near, setNear] = useState(() => Math.round(first / 10) * 10);
  const choose = (n: number) => { if (n === now.current) return; now.current = n; onChange(n); };
  const coast = useCoast(first, (x) => {
    strip.current?.style.setProperty('--ds-at', String(x));
    setNear(Math.round(x / 10) * 10);
    if (chooses.current) choose(amount(x));
  });
  const long = (ms: number) => (view.current && moves(view.current) ? ms : 0);
  const rest = () => {
    chooses.current = false;
    setBusy(false);
    if (from.current !== now.current) onEnd?.(now.current);
    from.current = now.current;
  };
  // Set from outside, or by a key, it goes there by itself.
  useEffect(() => { now.current = value; if (!busy) { from.current = value; coast.to(at(value), long(350)); } }, [value, busy, min, max, step]);
  /** One choice, made at once. The ruler follows. */
  const go = (n: number) => { from.current = now.current; choose(snap(n, min, max, step)); coast.to(at(now.current), long(350)); rest(); };

  const gap = () => 0.625 * toRem() * (getComputedStyle(view.current!).direction === 'rtl' ? -1 : 1);
  const hand = useHand({
    off: disabled,
    down: () => { view.current?.focus({ preventScroll: true }); coast.stop(); begun.current = coast.at; },
    move: (_, h) => { if (!h.far) return; if (!chooses.current) { chooses.current = true; from.current = now.current; setBusy(true); } coast.set(gives(begun.current - h.dx / gap(), last)); },
    up: (e, h) => {
      if (!h.far) {
        const again = e.timeStamp - tapped.current < 350;
        tapped.current = e.timeStamp;
        const box = view.current!.getBoundingClientRect();
        go(again && min < 0 && max > 0 ? 0 : amount(coast.at + (e.clientX - box.left - box.width / 2) / gap()));
        return;
      }
      const run = runOn(coast.at, long(1) ? -h.vx / gap() : 0, last);
      coast.to(run.to, long(run.ms), rest);
    },
  });
  const keys = (e: KeyboardEvent) => {
    const back = getComputedStyle(e.currentTarget).direction === 'rtl' ? 1 : -1;
    const to = { ArrowLeft: now.current + back * step, ArrowRight: now.current - back * step, ArrowDown: now.current - step, ArrowUp: now.current + step, PageDown: now.current - 10 * step, PageUp: now.current + 10 * step, Home: min, End: max }[e.key];
    if (to === undefined || disabled) return;
    e.preventDefault();
    go(to);
  };
  return (
    <div className="ds-slider" data-look="ruler" data-off={disabled || undefined}>
      <span className="ds-slider-label" id={`${id}-label`}>{label}</span>
      <span className="ds-slider-figure"><Figure value={value} show={show} still={busy} /></span>
      <div
        ref={view} className="ds-slider-ruler" data-held={busy || undefined} role="slider" tabIndex={disabled ? -1 : 0} aria-labelledby={`${id}-label`} aria-describedby={hint ? `${id}-hint` : undefined}
        aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={show(value)} aria-disabled={disabled || undefined} onKeyDown={keys} {...hand}
      >
        <div ref={strip} className="ds-slider-strip" aria-hidden="true" style={{ '--ds-at': first } as CSSProperties}>
          {marksOf(near - 70, near + 70, min, max, step).map((m) => <i key={m.n} data-size={m.size} style={{ '--ds-n': m.n } as CSSProperties}>{m.words !== undefined && <b>{m.words}</b>}{m.none && <u />}</i>)}
        </div>
        <span className="ds-slider-needle" />
      </div>
      <Hint id={id} hint={hint} says={false} />
    </div>
  );
}
