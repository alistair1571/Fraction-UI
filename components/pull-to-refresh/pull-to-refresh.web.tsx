'use client';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { IconButton } from '../icon-button/icon-button.web';
import { useNow } from '../notification-list/notification-list.props';
import { play, useMoves } from '../shared/motion.web';
import { Ring } from '../shared/ring.web';
import './pull-to-refresh.css';
import { enough, give, saidAt, standing, wordsAt, type PullToRefreshProps } from './pull-to-refresh.props';
import { usePull } from './use-pull';

export function PullToRefresh({ onRefresh, children, updated, label = 'Refresh' }: PullToRefreshProps) {
  const it = usePull(onRefresh);
  const now = useNow();
  const around = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const gap = useRef<HTMLDivElement>(null);
  const y = useRef(0);
  const words = wordsAt(it.stage, it.fresh, updated, now);

  // Only what a refresh brings is moved. Anything else that changes in the list is not ours.
  const rows = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { rows.current = it.busy ? list.current : null; }, [it.busy]);
  useMoves(rows, { of: 'li:not(li li)', way: 'drop' });

  /** Where the list stands. The gap comes down half as fast, out from under what is above. */
  const put = (to: number, ease?: 'touch' | 'move') => {
    const from = y.current;
    y.current = to;
    around.current!.style.setProperty('--ds-y', `${to}px`);
    around.current!.style.setProperty('--ds-seen', String(Math.min(1, to / standing)));
    if (!ease || from === to) return;
    play(list.current!, [{ transform: `translateY(${from}px)` }, { transform: `translateY(${to}px)` }], ease);
    play(gap.current!, [{ transform: `translateY(${from / 2}px)`, opacity: from / standing }, { transform: `translateY(${to / 2}px)`, opacity: to / standing }], ease);
  };
  useLayoutEffect(() => { if (it.stage === 'fetch') put(standing, 'move'); else if (it.stage === 'rest') put(0, 'move'); }, [it.stage]);

  const latest = useRef(it);
  latest.current = it;
  // A finger. It has to be able to stop the page from moving, which React's own events cannot.
  useEffect(() => {
    const el = around.current!;
    let from: { x: number; y: number } | undefined;
    let ours = false;
    const top = (target: EventTarget | null) => {
      for (let x = target as HTMLElement | null; x; x = x.parentElement) if (x.scrollTop > 0) return false;
      return scrollY <= 0;
    };
    const start = (e: TouchEvent) => { ours = false; from = e.touches.length === 1 && !latest.current.busy && top(e.target) ? { x: e.touches[0]!.clientX, y: e.touches[0]!.clientY } : undefined; };
    const move = (e: TouchEvent) => {
      if (!from) return;
      const dx = e.touches[0]!.clientX - from.x, dy = e.touches[0]!.clientY - from.y;
      if (!ours) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (dy <= 0 || Math.abs(dx) > dy) { from = undefined; return; }
        ours = true;
      }
      if (e.cancelable) e.preventDefault();
      const to = give(dy);
      put(to);
      const full = to >= enough;
      if (full && latest.current.stage !== 'full') navigator.vibrate?.(8);
      latest.current.set(full ? 'full' : 'pull');
      el.style.setProperty('--ds-left', String(1 - Math.min(1, to / enough)));
    };
    const end = (e: TouchEvent) => {
      if (!ours) return;
      from = undefined;
      ours = false;
      if (e.type === 'touchend' && y.current >= enough) { void latest.current.run(); return; }
      put(0, 'touch');
      latest.current.set('rest');
    };
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: false });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
    // The browser has its own way of pulling a page, which would reload all of it.
    const page = document.documentElement;
    const was = page.style.overscrollBehaviorY;
    page.style.overscrollBehaviorY = 'contain';
    return () => { page.style.overscrollBehaviorY = was; el.removeEventListener('touchstart', start); el.removeEventListener('touchmove', move); el.removeEventListener('touchend', end); el.removeEventListener('touchcancel', end); };
  }, []);

  const held = it.stage === 'pull' || it.stage === 'full' || it.stage === 'rest';
  return (
    <div ref={around} className="ds-pull" data-stage={it.stage}>
      {/* For a mouse and a keyboard, which cannot pull. */}
      <div className="ds-pull-by"><span>{updated ? wordsAt('rest', 0, updated, now) : ''}</span><IconButton icon="refresh" label={label} size="sm" disabled={it.busy} onPress={() => { void it.run(); }} /></div>
      <div className="ds-pull-view">
        <div ref={gap} className="ds-pull-gap" aria-hidden="true"><Ring held={held} result={it.stage === 'new' || it.stage === 'none' ? 'done' : it.stage === 'failed' ? 'failed' : undefined} /><span>{words}</span></div>
        <div ref={list} className="ds-pull-list" aria-busy={it.stage === 'fetch' || undefined}>{children}</div>
      </div>
      <span className="ds-hidden" role="status">{saidAt(it.stage, words)}</span>
    </div>
  );
}
