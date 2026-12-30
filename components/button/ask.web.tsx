'use client';
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type RefObject } from 'react';
import { Glyph } from '../icon/icon.web';
import { leaveBehind, moves, play } from '../shared/motion.web';
import { around, refocus } from '../shared/refocus';
import { Spinner } from '../shared/spinner.web';
import { answerOf, askFor, holdFor, keepFor, slidTo, type Confirming } from './button.props';
import { celebrates } from './burst.web';
import { Face } from './face.web';
import { usePress } from './use-press';

/** The question that is open. The next one closes it. */
let shut: (() => void) | undefined;

interface Asked { from: RefObject<HTMLElement | null>; question: string; answer: string; about: string | undefined; danger: boolean; busy: boolean; onYes: () => void; onClose: (back: boolean) => void }

/** The button, opened sideways into its question. It lies over what is beside it, in the browser's top layer, so nothing cuts it off. */
function Question({ from, question, answer, about, danger, busy, onYes, onClose }: Asked) {
  const ref = useRef<HTMLDivElement>(null);
  const now = useRef({ onClose, busy });
  now.current = { onClose, busy };
  useLayoutEffect(() => {
    const el = ref.current!;
    const parents = around(from.current);
    const close = () => { if (!now.current.busy) now.current.onClose(false); };
    shut?.();
    shut = close;
    el.showPopover?.();
    const place = () => {
      const button = from.current;
      if (!button) return;
      const at = button.getBoundingClientRect();
      // The row it is in, or whatever holds it that has room to spare.
      let row: Element = button.closest('li, tr, [role=row], .ds-row') ?? button.parentElement!;
      while (row.parentElement && row !== document.body && row.getBoundingClientRect().width < el.scrollWidth && !row.matches('li, tr, .ds-card, .ds-modal > *')) row = row.parentElement;
      const room = row.getBoundingClientRect();
      const page = document.documentElement.clientWidth;
      const left = Math.max(0, room.left), right = Math.min(page, room.right);
      el.style.width = '';
      const wide = el.offsetWidth;
      const end = at.left + at.width / 2 > (left + right) / 2;
      const x = end ? at.right - wide : at.left;
      const whole = x < left || x + wide > right;
      const start = whole ? left : x;
      if (whole) el.style.width = `${right - left}px`;
      const tall = el.offsetHeight;
      const top = at.top + at.height / 2 - tall / 2;
      el.style.left = `${start}px`;
      el.style.top = `${top}px`;
      const width = whole ? right - left : wide;
      el.style.setProperty('--ds-from', `${Math.max(0, at.top - top)}px ${Math.max(0, start + width - at.right)}px ${Math.max(0, top + tall - at.bottom)}px ${Math.max(0, at.left - start)}px`);
    };
    place();
    el.querySelector<HTMLElement>('[data-cancel] > .ds-button')?.focus({ preventScroll: true });
    let timer = setTimeout(close, askFor);
    const again = () => { clearTimeout(timer); timer = setTimeout(close, askFor); };
    const outside = (e: Event) => { if (!el.contains(e.target as Node)) close(); };
    document.addEventListener('pointerdown', outside);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    el.addEventListener('keydown', again);
    el.addEventListener('pointermove', again);
    return () => {
      if (shut === close) shut = undefined;
      clearTimeout(timer);
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
      const inside = el.contains(document.activeElement);
      leaveBehind(el);
      // What it asked about has gone, and its button with it. Focus goes to what is near.
      if (inside) queueMicrotask(() => { if (!from.current?.isConnected) refocus(parents); });
    };
  }, [from]);
  const keys = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; e.preventDefault(); e.stopPropagation(); if (!busy) onClose(true); };
  return (
    <div ref={ref} className="ds-question" popover="manual" role="group" aria-label={question} onKeyDown={keys} onClick={(e) => e.stopPropagation()}>
      <span className="ds-question-words">{question}</span>
      <Face label={answer} about={about} size="sm" variant={danger ? 'danger' : 'primary'} busy={busy} press={onYes} />
      <span data-cancel=""><Face label="Cancel" size="sm" variant="secondary" disabled={busy} press={() => onClose(true)} /></span>
    </div>
  );
}

/** A Button that needs more than one press. Whatever the way in, a keyboard and a screen reader get the question. */
export function Asks({ onPress, confirm, question, ...rest }: Confirming) {
  const { press, busy, done } = usePress(onPress);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState(false);
  // The answer is over: the question goes, and the button says how it went.
  useEffect(() => { if (asked && !busy) { setAsked(false); setOpen(false); button.current?.focus({ preventScroll: true }); } }, [asked, busy]);
  const ask = () => { if (!rest.disabled && !rest.loading && !busy) setOpen(true); };
  const close = (back: boolean) => { setOpen(false); if (back) queueMicrotask(() => button.current?.focus({ preventScroll: true })); };
  const yes = () => { setAsked(true); press(); };
  const shown = open && (
    <Question from={button} question={question} answer={answerOf(rest.label)} about={rest.about} danger={rest.variant === 'danger' || (confirm === 'ask' && rest.variant !== 'primary')} busy={busy} onYes={yes} onClose={close} />
  );
  const face = { ...rest, busy: busy && !open, worked: done, box: button };
  const hidden = open ? { 'data-asking': true } : {};
  if (confirm === 'slide') return <><Slides {...face} press={press} ask={ask} asking={open} />{shown}</>;
  if (confirm === 'hold') return <><Holds {...face} press={press} ask={ask} asking={open} />{shown}</>;
  return <><Face {...face} press={ask} more={{ ...hidden, 'aria-expanded': open }} />{shown}</>;
}

type Way = Omit<Parameters<typeof Face>[0], 'box' | 'press'> & { box: RefObject<HTMLButtonElement | null>; press: () => void; ask: () => void; asking: boolean };
/** A press that no finger could make. Some screen readers press in this way, and they cannot hold. */
const tooQuick = 40;

function Holds({ press, ask, asking, box, ...rest }: Way) {
  const fill = useRef<HTMLSpanElement>(null);
  const run = useRef<Animation>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const since = useRef<number>(undefined);
  const wide = useRef<number>(undefined);
  const [keep, setKeep] = useState(false);
  useEffect(() => () => clearTimeout(timer.current), []);
  const off = rest.disabled || rest.loading || rest.busy;
  const back = () => {
    const going = run.current;
    if (!going) return;
    // It runs back faster than it came. Where people asked for less motion it is simply gone.
    if (!moves(box.current!) || !going.updatePlaybackRate) { going.cancel(); return; }
    going.updatePlaybackRate(-5);
    going.play();
  };
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (off || e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    clearTimeout(timer.current);
    since.current = Date.now();
    wide.current = e.currentTarget.offsetWidth;
    run.current?.cancel();
    run.current = fill.current?.animate?.([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: holdFor, fill: 'both' });
    timer.current = setTimeout(() => {
      since.current = undefined;
      setKeep(false);
      press();
      // The colour stays while it works, and runs back once the words have taken over.
      timer.current = setTimeout(back, 400);
    }, holdFor);
  };
  const up = (e: PointerEvent) => {
    if (since.current === undefined) return;
    const held = Date.now() - since.current;
    since.current = undefined;
    clearTimeout(timer.current);
    back();
    if (e.type !== 'pointerup') return;
    if (held < tooQuick) { ask(); return; }
    setKeep(true);
    timer.current = setTimeout(() => setKeep(false), keepFor);
  };
  const label = keep ? 'Keep holding' : rest.label;
  return (
    <Face
      {...rest}
      label={label}
      box={box}
      over={<span ref={fill} className="ds-button-fill" aria-hidden="true">{rest.icon && <Glyph name={rest.icon} />}<span>{label}</span></span>}
      more={{
        'data-hold': true, ...(asking ? { 'data-asking': true } : {}), 'aria-expanded': asking,
        ...(keep && wide.current ? { style: { minWidth: wide.current } } : {}),
        onPointerDown: down, onPointerUp: up, onPointerCancel: up, onContextMenu: (e) => e.preventDefault(),
        // No pointer made this press, so it came from a keyboard, a switch or a screen reader.
        onClick: (e: MouseEvent) => { if (e.detail === 0 && !off) ask(); },
      }}
    />
  );
}

function Slides({ press, ask, asking, box, label, about, variant = 'primary', size = 'md', loading: waiting, doneLabel, celebrate, disabled, fullWidth, busy, worked }: Way) {
  const track = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; at: number; moved: boolean }>(undefined);
  const gone = useRef(0);
  const loading = waiting || busy;
  const done = worked && !!doneLabel;
  useEffect(() => { if (done && celebrate) celebrates(track.current!); }, [done, celebrate]);
  const off = disabled || loading || done;
  const far = () => { const el = track.current!, knob = box.current!; return Math.max(1, el.clientWidth - knob.offsetWidth - 2 * knob.offsetLeft); };
  const put = (x: number) => { gone.current = x; track.current!.style.setProperty('--ds-x', `${x}px`); track.current!.style.setProperty('--ds-part', String(x / far())); };
  const settle = (to: number, how: 'touch' | 'move' | 'move-fast') => { const from = gone.current; put(to); if (from !== to) play(box.current!, [{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], how); };
  // Once it is over it goes home, ready for another time.
  const was = useRef(false);
  const away = !!(loading || done);
  useEffect(() => { if (was.current && !away && !start.current) settle(0, 'move'); was.current = away; }, [away]);
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (off || e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    start.current = { x: e.clientX - gone.current, at: Date.now(), moved: false };
    track.current!.dataset.held = '';
  };
  const move = (e: PointerEvent) => {
    const from = start.current;
    if (!from) return;
    const x = Math.max(0, Math.min(far(), e.clientX - from.x));
    if (x > 3) from.moved = true;
    put(x);
  };
  const up = (e: PointerEvent) => {
    const from = start.current;
    if (!from) return;
    start.current = undefined;
    delete track.current!.dataset.held;
    if (e.type === 'pointerup' && gone.current >= far() * slidTo) {
      settle(far(), 'move-fast');
      const before = gone.current;
      press();
      // Nothing to wait for: it has gone ahead already.
      setTimeout(() => { if (!was.current && gone.current === before) settle(0, 'move'); }, 400);
      return;
    }
    settle(0, 'touch');
    if (e.type === 'pointerup' && !from.moved && Date.now() - from.at < tooQuick) ask();
  };
  return (
    <>
      <div ref={track} className="ds-slide" data-variant={variant} data-size={size} data-full={fullWidth || undefined} data-off={disabled || undefined} data-done={done || undefined} data-busy={loading || undefined} data-asking={asking || undefined}>
        <span className="ds-slide-words" aria-hidden="true">{label}</span>
        {doneLabel && <span className="ds-slide-done" aria-hidden="true">{doneLabel}</span>}
        <button
          ref={box} className="ds-slide-knob" type="button" disabled={disabled} aria-disabled={loading || undefined} aria-busy={loading || undefined} aria-expanded={asking}
          aria-label={about ? `${answerOf(label)}, ${about}` : answerOf(label)}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          onClick={(e) => { if (e.detail === 0 && !off) ask(); }}
        >
          {loading ? <Spinner /> : <Glyph name={done ? 'check' : 'forward'} />}
        </button>
      </div>
      {doneLabel && <span className="ds-hidden" role="status">{done ? doneLabel : ''}</span>}
    </>
  );
}
