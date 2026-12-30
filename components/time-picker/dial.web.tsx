import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { Button } from '../button/button.web';
import { useHand } from '../shared/hand.web';
import { moves, timing } from '../shared/motion.web';
import { Roll } from '../shared/roll.web';
import { useTween } from '../shared/tween';
import { halfOf, handOf, hourAllowed, hoursOn, knob, minutesOn, openAt, outer, shortWay, spot, timeAt, turned, two, type Limits, type Part } from './clock';
import { allowed, halves, minutes, show } from './times';

const pct = (n: number) => `${Math.round(n * 1e4) / 100}%`;

/** A clock face to set a time on: the hour first, and then the minutes. */
export function Dial({ value, onPick, onDone, every = 5, locale, part: first = 'hour', focus = true, ...limits }: { value: string | null; onPick: (time: string) => void; onDone: () => void; every?: number; locale: string; part?: Part; focus?: boolean } & Limits) {
  const face = useRef<HTMLDivElement>(null);
  const [part, setPart] = useState<Part>(first);
  const [held, setHeld] = useState(false);
  const [start] = useState(() => openAt(value, limits));
  const time = value ?? start;
  const now = useRef(time);
  useEffect(() => { now.current = time; });
  const twelve = halves(locale);
  const hour = Math.floor(minutes(time) / 60), minute = minutes(time) % 60;
  const half = hour < 12 ? 'am' : 'pm';
  const next = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(next.current), []);
  useEffect(() => { if (focus) face.current?.focus({ preventScroll: true }); }, [focus]);

  const to = handOf(time, part, twelve);
  const angle = useRef(to.angle);
  angle.current = shortWay(angle.current, to.angle);
  const was = useRef(part);
  const [turn = 0, far = outer] = useTween([angle.current, to.far], () => {
    const el = face.current;
    const swings = was.current !== part;
    was.current = part;
    if (!el || !moves(el)) return { ms: 0, curve: [0, 0, 1, 1] };
    const { ms, curve } = timing(el, held ? 'effect-fast' : swings ? 'move' : 'move-fast');
    const four = curve.match(/-?[\d.]+/g)?.map(Number) ?? [];
    return { ms, curve: (four.length === 4 ? four : [0.2, 0, 0, 1]) as [number, number, number, number] };
  });
  const at = spot(turn, far);

  const pick = (t: string | undefined) => { if (!t || (t === now.current && value)) return; now.current = t; onPick(t); };
  const read = (e: PointerEvent, by: number) => { const r = face.current!.getBoundingClientRect(); pick(timeAt((e.clientX - r.left) / (r.width || 1), (e.clientY - r.top) / (r.height || 1), now.current, part, twelve, by, limits)); };
  const hand = useHand({
    down: (e) => { clearTimeout(next.current); face.current?.focus({ preventScroll: true }); read(e, Math.max(1, every)); },
    // A press lands on a round time. A hand that moves can have any.
    move: (e, h) => { if (h.far) { setHeld(true); read(e, 1); } },
    up: () => { setHeld(false); if (part === 'hour') next.current = setTimeout(() => setPart('minute'), 220); },
  });
  const keys = (e: KeyboardEvent) => {
    const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[e.key];
    if (by) { e.preventDefault(); pick(turned(now.current, part, by, limits)); }
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (part === 'hour') setPart('minute'); else onDone();
  };
  /** Drawn twice: once in ink, and once in the colour of the knob, which only its circle lets through. */
  const numbers = (on: boolean) => (
    <span className="ds-dial-numbers" data-knob={on || undefined} aria-hidden="true" style={on ? { clipPath: `circle(${pct(knob)} at ${pct(at.x)} ${pct(at.y)})` } : undefined}>
      <span className="ds-dial-set" data-part="hour" data-on={part === 'hour' || undefined}>{hoursOn(twelve, half).map((h) => <i key={h.hour} data-small={h.small || undefined} data-off={!hourAllowed(h.hour, limits) || undefined} style={{ left: pct(h.x), top: pct(h.y) }}>{h.words}</i>)}</span>
      <span className="ds-dial-set" data-part="minute" data-on={part === 'minute' || undefined}>{minutesOn.map((m) => <i key={m.minute} data-off={!allowed(`${two(hour)}:${m.words}`, limits.min, limits.max) || undefined} style={{ left: pct(m.x), top: pct(m.y) }}>{m.words}</i>)}</span>
    </span>
  );
  const shown = twelve ? String(hour % 12 || 12) : two(hour);
  return (
    <div className="ds-dial">
      <div className="ds-dial-time">
        <button type="button" className="ds-dial-figure" aria-label={`${shown}, hour`} aria-pressed={part === 'hour'} onClick={() => { clearTimeout(next.current); setPart('hour'); }}><Roll text={shown} value={hour} /></button>
        <span aria-hidden="true">:</span>
        <button type="button" className="ds-dial-figure" aria-label={`${two(minute)}, minute`} aria-pressed={part === 'minute'} onClick={() => { clearTimeout(next.current); setPart('minute'); }}><Roll text={two(minute)} value={minute} /></button>
        {twelve && <span className="ds-dial-halves" role="group" aria-label="Half of the day">{(['am', 'pm'] as const).map((x) => <button key={x} type="button" aria-pressed={x === half} disabled={!halfOf(time, x, limits)} onClick={() => { if (x !== half) pick(halfOf(now.current, x, limits)); }}>{x}</button>)}</span>}
      </div>
      <div ref={face} className="ds-dial-face" data-held={held || undefined} role="slider" tabIndex={0} aria-label={part === 'hour' ? 'Hour' : 'Minute'} aria-valuemin={0} aria-valuemax={part === 'hour' ? 23 : 59} aria-valuenow={part === 'hour' ? hour : minute} aria-valuetext={show(time, locale)} onKeyDown={keys} {...hand}>
        {numbers(false)}
        <span className="ds-dial-hand" style={{ '--ds-turn': `${turn - 90}deg`, '--ds-far': pct(far - knob) } as CSSProperties} />
        <span className="ds-dial-pin" />
        {numbers(true)}
      </div>
      <div className="ds-dial-end"><Button label="Done" onPress={() => { if (!value) onPick(now.current); onDone(); }} /></div>
    </div>
  );
}
