'use client';
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as Press, type ReactNode } from 'react';
import { Glyph } from '../icon/icon.web';
import { Menu } from '../menu/menu.web';
import { play } from '../shared/motion.web';
import { pull, settle, type RowAction } from './list-row.props';

/** Only one row is open at a time. */
let shut: (() => void) | undefined;

/** What can be done to a row: behind it under a finger, and in a menu at its end with a mouse or a screen reader. */
export function Swipe({ title, actions, children }: { title: string; actions: RowAction[]; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const face = useRef<HTMLDivElement>(null);
  const behind = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const acted = useRef(false);
  const stop = useRef<() => void>(undefined);
  const first = actions[0];
  const width = () => { const el = behind.current!; return parseFloat(getComputedStyle(el).getPropertyValue('--ds-one')) * parseFloat(getComputedStyle(document.documentElement).fontSize) * actions.length; };
  const at = useRef(0);
  const place = (x: number, soft: boolean) => {
    const from = at.current;
    at.current = x;
    const rtl = getComputedStyle(box.current!).direction === 'rtl' ? 1 : -1;
    const frames = (n: number) => `translateX(${rtl * n}px)`;
    face.current!.style.transform = x ? frames(x) : '';
    behind.current!.style.width = `${x}px`;
    if (!soft || from === x) return;
    play(face.current!, [{ transform: frames(from) }, { transform: frames(x) }], x ? 'move-fast' : 'touch');
    play(behind.current!, [{ width: `${from}px`, visibility: 'visible' }, { width: `${x}px`, visibility: 'visible' }], x ? 'move-fast' : 'touch');
  };
  const close = useRef(() => {});
  close.current = () => { setOpen(false); if (box.current) place(0, true); if (shut === mine.current) shut = undefined; };
  const mine = useRef(() => close.current());
  useEffect(() => () => { stop.current?.(); if (shut === mine.current) shut = undefined; }, []);

  // A row that was dealt with folds away, and the ones below close the gap.
  useLayoutEffect(() => {
    const el = box.current!;
    const row = (el.closest('.ds-list-item') ?? el) as HTMLElement;
    return () => {
      const parent = row.parentElement;
      const next = row.nextSibling;
      if (!acted.current || !parent || !row.animate) return;
      const high = row.offsetHeight;
      queueMicrotask(() => {
        if (row.isConnected || !parent.isConnected) return;
        const ghost = row.cloneNode(true) as HTMLElement;
        for (const x of [ghost, ...ghost.querySelectorAll('*')]) for (const n of ['id', 'role', 'name']) x.removeAttribute(n);
        ghost.inert = true;
        ghost.setAttribute('aria-hidden', 'true');
        parent.insertBefore(ghost, next?.parentNode === parent ? next : null);
        const run = play(ghost, [{ height: `${high}px`, opacity: 1, overflow: 'clip' }, { height: '0px', opacity: 0, overflow: 'clip' }], 'move-fast');
        if (run) run.finished.finally(() => ghost.remove()).catch(() => {}); else ghost.remove();
      });
    };
  }, []);

  const run = (a: RowAction) => {
    acted.current = true;
    const kept = () => { acted.current = false; close.current(); };
    const done = a.onPress();
    // Still here after that: it was not removed, so it closes.
    if (done instanceof Promise) void done.then(kept, kept); else setTimeout(kept, 50);
  };
  const down = (e: Press<HTMLDivElement>) => {
    if (e.pointerType !== 'touch' || e.isPrimary === false || stop.current) return;
    if (shut && shut !== mine.current) shut();
    const start = { x: e.clientX, y: e.clientY, at: at.current };
    const rtl = getComputedStyle(box.current!).direction === 'rtl' ? 1 : -1;
    let moving = false;
    const go = (m: PointerEvent) => {
      const dx = (m.clientX - start.x) * rtl;
      if (!moving) { if (Math.hypot(m.clientX - start.x, m.clientY - start.y) < 8) return; if (Math.abs(m.clientY - start.y) > Math.abs(dx)) { end(); return; } moving = true; box.current!.dataset.moving = ''; }
      const x = pull(start.at + dx, width(), first);
      place(x, false);
      box.current!.toggleAttribute('data-all', settle(x, box.current!.offsetWidth, width(), first) === 'do');
    };
    const end = () => { removeEventListener('pointermove', go); removeEventListener('pointerup', up); removeEventListener('pointercancel', off); stop.current = undefined; if (box.current) { delete box.current.dataset.moving; box.current.removeAttribute('data-all'); } };
    const finish = (how: ReturnType<typeof settle>) => {
      if (how === 'do') { place(box.current!.offsetWidth, true); run(first!); }
      else if (how === 'open') { setOpen(true); place(width(), true); shut = mine.current; }
      else close.current();
    };
    const up = () => {
      const was = moving;
      end();
      if (was) {
        const quiet = (c: Event) => { c.preventDefault(); c.stopPropagation(); };
        addEventListener('click', quiet, { capture: true, once: true });
        setTimeout(() => removeEventListener('click', quiet, true));
        finish(settle(at.current, box.current!.offsetWidth, width(), first));
      }
    };
    const off = () => { const was = moving; end(); if (was) finish(start.at ? 'open' : 'shut'); };
    addEventListener('pointermove', go); addEventListener('pointerup', up); addEventListener('pointercancel', off);
    stop.current = end;
  };
  return (
    <div ref={box} className="ds-swipe" data-open={open || undefined}>
      {/* The same actions are in the menu, so these are for the finger only. */}
      <div ref={behind} className="ds-swipe-behind" aria-hidden="true" inert={!open}>
        {actions.slice(0, 3).map((a) => <button key={a.label} type="button" tabIndex={-1} data-tone={a.tone} onClick={() => run(a)}><Glyph name={a.icon} /><span>{a.label}</span></button>)}
      </div>
      <div ref={face} className="ds-swipe-face" onPointerDown={down} onClickCapture={(e) => { if (open) { e.preventDefault(); e.stopPropagation(); close.current(); } }}>
        {children}
        <span className="ds-swipe-more"><Menu label="More" about={title} size="sm" items={actions.map((a) => ({ label: a.label, icon: a.icon, ...(a.tone ? { tone: a.tone } : {}), onPress: () => run(a) }))} /></span>
      </div>
    </div>
  );
}
