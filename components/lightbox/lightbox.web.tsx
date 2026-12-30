'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Button } from '../button/button.web';
import { IconButton } from '../icon-button/icon-button.web';
import { moves, play } from '../shared/motion.web';
import { useStrip } from '../shared/strip.web';
import './lightbox.css';
import { closest, pull, restFor, saidOf, swipe, type LightboxProps } from './lightbox.props';

type Shot = LightboxProps['pictures'][number];

/** Where the picture is on the page now, and in view. */
function placeOf(src: string): HTMLImageElement | undefined {
  const all = [...document.querySelectorAll('img')].filter((x) => x.getAttribute('src') === src && !x.closest('.ds-lightbox') && x.getAttribute('aria-hidden') !== 'true');
  const seen = all.map((x) => ({ x, r: x.getBoundingClientRect() })).filter(({ r }) => r.width > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth);
  return seen.sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height)[0]?.x;
}

/** The small picture stands in until the large one is ready. */
function Frame({ shot, on, hold }: { shot: Shot; on: boolean; hold?: (el: HTMLDivElement | null) => void }) {
  const [state, setState] = useState<'loading' | 'here' | 'failed'>('loading');
  const [go, setGo] = useState(0);
  const large = shot.large ?? shot.src;
  return (
    <div ref={hold} className="ds-lightbox-picture" style={{ '--ds-shape': shot.width / shot.height || 1 } as never} data-state={state}>
      {state === 'failed' ? (
        <div className="ds-lightbox-failed"><p>{shot.alt}</p><Button label="Try again" size="sm" variant="secondary" onPress={() => { setGo(go + 1); setState('loading'); }} /></div>
      ) : (
        <>
          {shot.large && state === 'loading' && <img className="ds-lightbox-soft" src={shot.src} alt="" aria-hidden="true" draggable={false} />}
          <img key={go} src={large} alt={on ? shot.alt : ''} draggable={false} onLoad={() => setState('here')} onError={() => setState('failed')} />
        </>
      )}
    </div>
  );
}

export function Lightbox({ open, ...rest }: LightboxProps) {
  // It stays for as long as it takes to go back to its place.
  const [last, setLast] = useState(open);
  const [here, setHere] = useState(open !== null);
  if (open !== null && open !== last) setLast(open);
  if (open !== null && !here) setHere(true);
  const at = rest.pictures.findIndex((p) => p.id === last);
  return here && at >= 0 ? <Shown {...rest} at={at} leaving={open === null} onGone={() => setHere(false)} /> : null;
}

function Shown({ pictures, at, onOpen, actions = [], leaving, onGone }: Omit<LightboxProps, 'open'> & { at: number; leaving: boolean; onGone: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLDivElement | null>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const count = pictures.length;
  const shot = pictures[at]!;
  const { slots, drag, back } = useStrip(strip, at, count);
  const now = useRef({ at, onOpen, onGone, leaving });
  useLayoutEffect(() => { now.current = { at, onOpen, onGone, leaving }; });

  // ---- Closer ----
  const view = useRef({ k: 1, x: 0, y: 0 });
  const [near, setNear] = useState(false);
  const draw = (glide = false) => {
    const el = picture.current;
    if (!el) return;
    const { k, x, y } = view.current;
    el.toggleAttribute('data-glide', glide);
    el.style.transform = k === 1 && !x && !y ? '' : `translate(${x}px, ${y}px) scale(${k})`;
  };
  /** No further than its own edges. */
  const hold = (glide = true) => {
    const el = picture.current!, v = view.current;
    const room = (size: number, all: number) => Math.max(0, (size * v.k - all) / 2);
    const lim = (n: number, by: number) => Math.max(-by, Math.min(by, n));
    v.x = lim(v.x, room(el.offsetWidth, innerWidth));
    v.y = lim(v.y, room(el.offsetHeight, innerHeight));
    draw(glide);
  };
  /** The point under the finger stays where it is. */
  const closer = (to: number, cx = innerWidth / 2, cy = innerHeight / 2, glide = true) => {
    const v = view.current, r = picture.current!.getBoundingClientRect();
    const by = to / v.k;
    v.x += (cx - (r.left + r.width / 2)) * (1 - by);
    v.y += (cy - (r.top + r.height / 2)) * (1 - by);
    v.k = to;
    if (to <= 1) view.current = { k: 1, x: 0, y: 0 };
    setNear(to > 1);
    if (glide) hold(); else draw();
  };
  const full = () => closest(shot.width, picture.current!.offsetWidth);
  useLayoutEffect(() => { view.current = { k: 1, x: 0, y: 0 }; setNear(false); draw(); }, [at]);

  // ---- Opening and closing ----
  const away = useRef<HTMLElement>(undefined);
  /** The page keeps a gap for the picture that is up here. */
  const hide = (el: HTMLElement | undefined) => { if (away.current) away.current.style.visibility = ''; away.current = el; if (el) el.style.visibility = 'hidden'; };
  const travel = (from: HTMLElement, opening: boolean) => {
    const el = picture.current!, a = from.getBoundingClientRect(), b = el.getBoundingClientRect();
    const wide = el.offsetWidth, high = el.offsetHeight, corner = getComputedStyle(from.closest('[class*="ds-"]') ?? from).borderRadius;
    const there = { transform: `translate(${a.left + a.width / 2 - el.offsetLeft - wide / 2}px, ${a.top + a.height / 2 - el.offsetTop - high / 2}px)`, width: `${a.width}px`, height: `${a.height}px`, borderRadius: corner || '0' };
    const k = b.width / wide;
    const here = { transform: `translate(${b.left + b.width / 2 - el.offsetLeft - wide / 2}px, ${b.top + b.height / 2 - el.offsetTop - high / 2}px) scale(${k})`, width: `${wide}px`, height: `${high}px`, borderRadius: '0' };
    return play(el, opening ? [there, here] : [here, there], opening ? 'move' : 'move-fast');
  };
  useLayoutEffect(() => {
    const el = box.current!;
    el.showModal();
    el.focus();
    const from = placeOf(shot.src);
    if (from && moves(el)) { travel(from, true); hide(from); } else play(el, [{ opacity: 0 }, { opacity: 1 }], 'effect');
    play(veil.current!, [{ opacity: 0 }, { opacity: 1 }], 'effect');
    return () => { hide(undefined); if (el.open) el.close(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- it opens once
  }, []);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    // The page behind may have moved along with it. It is given a moment to draw.
    const wait = requestAnimationFrame(() => hide(moves(box.current!) ? placeOf(shot.src) : undefined));
    return () => cancelAnimationFrame(wait);
  }, [shot.src]);
  useLayoutEffect(() => {
    if (!leaving) return;
    const el = box.current!;
    const from = away.current ?? placeOf(shot.src);
    let live = true;
    const done = () => { if (!live) return; live = false; hide(undefined); el.close(); from?.closest<HTMLElement>('button, a, [tabindex]')?.focus({ preventScroll: true }); now.current.onGone(); };
    const run = from && moves(el) ? travel(from, false) : play(el, [{ opacity: 1 }, { opacity: 0 }], 'leave');
    run?.effect?.updateTiming({ fill: 'forwards' });
    const dark = play(veil.current!, [{ opacity: getComputedStyle(veil.current!).opacity }, { opacity: 0 }], 'leave');
    dark?.effect?.updateTiming({ fill: 'forwards' });
    if (run) run.finished.then(done, done); else done();
    // In a tab at the back nothing moves.
    const timer = setTimeout(done, 900);
    return () => { live = false; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- it leaves once
  }, [leaving]);

  // ---- Left alone ----
  const [idle, setIdle] = useState(false);
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wake = useCallback(() => {
    setIdle(false);
    clearTimeout(rest.current);
    rest.current = setTimeout(() => { if (!box.current?.querySelector('button:focus-visible')) setIdle(true); }, restFor);
  }, []);
  useEffect(() => { wake(); return () => clearTimeout(rest.current); }, [wake, at]);

  useEffect(() => {
    const row = thumbs.current, el = row?.children[at] as HTMLElement | undefined;
    if (row && el) row.scrollTo?.({ left: el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2, behavior: moves(row) ? 'smooth' : 'auto' });
  }, [at]);

  const close = () => { if (!leaving) onOpen(null); };
  const go = (to: number) => { const next = pictures[to]; if (next && to !== at && !leaving) onOpen(next.id); };
  const keys = (e: KeyboardEvent) => {
    e.stopPropagation();
    wake();
    const does = { Escape: close, ArrowRight: () => go(at + 1), ArrowLeft: () => go(at - 1), '+': () => closer(full()), '=': () => closer(full()), '-': () => closer(1) }[e.key];
    if (does) { e.preventDefault(); does(); }
  };

  // ---- Fingers ----
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const act = useRef<{ x: number; y: number; vx: number; vy: number; way?: 'side' | 'down'; far: number; pinch?: number; k: number; time: number }>(undefined);
  const tap = useRef({ time: 0, x: 0, y: 0 });
  const spread = () => { const [a, b] = [...fingers.current.values()] as [{ x: number; y: number }, { x: number; y: number }]; return { far: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  const down = (e: PointerEvent) => {
    if (e.button || leaving || (e.target as Element).closest('button')) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const v = view.current;
    act.current = { x: e.clientX, y: e.clientY, vx: v.x, vy: v.y, far: act.current?.far ?? 0, k: v.k, time: e.timeStamp, ...(fingers.current.size === 2 ? { pinch: spread().far, far: 99 } : {}) };
  };
  const move = (e: PointerEvent) => {
    wake();
    const a = act.current;
    if (!a || !fingers.current.has(e.pointerId)) return;
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (a.pinch) { if (fingers.current.size === 2) { const s = spread(); closer(Math.max(0.7, Math.min(5, (a.k * s.far) / a.pinch)), s.x, s.y, false); } return; }
    const dx = e.clientX - a.x, dy = e.clientY - a.y;
    a.far = Math.max(a.far, Math.hypot(dx, dy));
    if (a.far < 6) return;
    if (view.current.k > 1) { view.current.x = a.vx + dx; view.current.y = a.vy + dy; draw(); return; }
    a.way ??= Math.abs(dy) > Math.abs(dx) || count === 1 ? 'down' : 'side';
    if (a.way === 'side') { drag(dx); return; }
    // The dark thins as it is pulled, so people see that letting go will close it.
    picture.current!.style.transform = `translateY(${dy}px) scale(${1 - Math.min(0.25, Math.abs(dy) / 1400)})`;
    veil.current!.style.opacity = String(1 - Math.min(0.75, Math.abs(dy) / 360));
  };
  const up = (e: PointerEvent) => {
    const a = act.current;
    fingers.current.delete(e.pointerId);
    if (!a) return;
    if (fingers.current.size) { const [f] = [...fingers.current.values()]; act.current = { ...a, x: f!.x, y: f!.y, vx: view.current.x, vy: view.current.y, k: view.current.k }; delete act.current.pinch; return; }
    act.current = undefined;
    const dx = e.clientX - a.x, dy = e.clientY - a.y;
    if (a.far < 6 && e.type === 'pointerup') {
      const t = tap.current;
      if (e.timeStamp - t.time < 320 && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 24) { tap.current = { time: 0, x: 0, y: 0 }; closer(view.current.k > 1 ? 1 : full(), e.clientX, e.clientY); } else tap.current = { time: e.timeStamp, x: e.clientX, y: e.clientY };
      return;
    }
    if (view.current.k > 1) { hold(); return; }
    if (view.current.k < 1 || a.pinch) { closer(1); return; }
    const fast = (n: number) => Math.abs(n) / Math.max(1, e.timeStamp - a.time) > 0.6 && Math.abs(n) > 24;
    if (a.way === 'side') { const to = at - Math.sign(dx); if (e.type === 'pointerup' && (Math.abs(dx) > swipe || fast(dx)) && pictures[to]) go(to); else back(); return; }
    if (a.way !== 'down') return;
    if (e.type === 'pointerup' && Math.abs(dy) > pull) { close(); return; }
    const el = picture.current!, was = el.style.transform;
    el.style.transform = '';
    veil.current!.style.opacity = '';
    play(el, [{ transform: was }, { transform: 'none' }], 'touch');
  };
  return (
    <dialog ref={box} className="ds-lightbox ds-dark" aria-label={shot.alt} data-idle={idle || undefined} data-near={near || undefined} data-leaving={leaving || undefined} tabIndex={-1} onCancel={(e) => { e.preventDefault(); close(); }} onKeyDown={keys} onPointerMove={wake} onClick={(e) => e.stopPropagation()}>
      <div ref={veil} className="ds-lightbox-veil" />
      <div className="ds-lightbox-stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div ref={strip} className="ds-lightbox-strip">
          {slots.map(({ n, slot }) => (
            <div key={pictures[n]!.id} className="ds-lightbox-slide" style={{ left: `${slot * 100}%` }} inert={slot !== 0} aria-hidden={slot !== 0 || undefined}>
              <Frame shot={pictures[n]!} on={slot === 0} {...(slot === 0 ? { hold: (el: HTMLDivElement | null) => { if (el) picture.current = el; } } : {})} />
            </div>
          ))}
        </div>
      </div>
      <div className="ds-lightbox-top">
        <span aria-hidden="true">{count > 1 ? `${at + 1} of ${count}` : ''}</span>
        {actions.map((a) => <IconButton key={a.label} icon={a.icon} label={a.label} size="lg" onPress={() => a.onPress(shot.id)} />)}
        <IconButton icon="close" label="Close" size="lg" onPress={close} />
      </div>
      {count > 1 && <div className="ds-lightbox-side" data-side="before"><IconButton icon="previous" label="Previous" size="lg" disabled={at === 0} onPress={() => go(at - 1)} /></div>}
      {count > 1 && <div className="ds-lightbox-side" data-side="after"><IconButton icon="forward" label="Next" size="lg" disabled={at === count - 1} onPress={() => go(at + 1)} /></div>}
      <div className="ds-lightbox-foot">
        {shot.caption && <p>{shot.caption}</p>}
        {count > 1 && <div ref={thumbs} className="ds-lightbox-thumbs">{pictures.map((p, i) => <button key={p.id} type="button" aria-label={p.alt} aria-current={i === at || undefined} onClick={() => go(i)}><img src={p.src} alt="" loading="lazy" draggable={false} /></button>)}</div>}
      </div>
      <span className="ds-hidden" role="status">{saidOf(shot.alt, at, count)}</span>
    </dialog>
  );
}
