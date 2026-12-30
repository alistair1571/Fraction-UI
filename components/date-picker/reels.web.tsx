import { useEffect, useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import { Button } from '../button/button.web';
import { useHand } from '../shared/hand.web';
import { moves } from '../shared/motion.web';
import { paled } from './turns';
import { useReels } from './use-reels';

function Reel({ label, items, at, onTurn, onRest, beside }: { label: string; items: string[]; at: number; onTurn: (i: number) => void; onRest: () => void; beside: (by: 1 | -1) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useRef(at);
  /** It is on its way to a line that was asked for, so what passes the band means nothing. */
  const goal = useRef<number>(undefined);
  const still = useRef<ReturnType<typeof setTimeout>>(undefined);
  const dragged = useRef(false);
  const begun = useRef(0);
  const tall = () => ref.current!.querySelector('li')?.offsetHeight || 36;
  const paint = () => {
    const el = ref.current!, line = el.scrollTop / tall();
    el.querySelectorAll('li').forEach((li, i) => { const { opacity, scale } = paled(i - line); if (li.dataset.at === String(opacity)) return; li.dataset.at = String(opacity); li.style.opacity = String(opacity); li.style.scale = String(scale); });
  };
  const go = (i: number, smooth: boolean) => {
    const el = ref.current!;
    const top = i * tall();
    if (Math.abs(el.scrollTop - top) < 1) { goal.current = undefined; return; }
    goal.current = i;
    if (el.scrollTo) el.scrollTo({ top, behavior: smooth && moves(el) ? 'smooth' : 'instant' }); else el.scrollTop = top;
  };
  useLayoutEffect(() => { go(at, false); paint(); goal.current = undefined; return () => clearTimeout(still.current); }, []);
  // In a panel that opens it has no height until the panel is there, so it goes to its line again then.
  useEffect(() => { go(seen.current, false); goal.current = undefined; paint(); }, []);
  useEffect(() => { if (at !== seen.current) { seen.current = at; go(at, true); } paint(); }, [at, items.length]);
  const turn = (i: number) => { const to = Math.min(items.length - 1, Math.max(0, i)); if (to === seen.current) return; seen.current = to; onTurn(to); };
  const scrolled = () => {
    paint();
    clearTimeout(still.current);
    still.current = setTimeout(() => { goal.current = undefined; onRest(); }, 140);
    const line = Math.round(ref.current!.scrollTop / tall());
    if (goal.current === undefined) turn(line);
    else if (goal.current === line) goal.current = undefined;
  };
  // A finger scrolls it by itself. A mouse has to be able to turn it as well.
  const hand = useHand({
    down: (e) => { dragged.current = false; ref.current!.focus({ preventScroll: true }); if (e.pointerType !== 'mouse') return false; begun.current = ref.current!.scrollTop; goal.current = undefined; return true; },
    move: (_, h) => { if (!h.far) return; dragged.current = true; ref.current!.dataset.held = ''; ref.current!.scrollTop = begun.current - h.dy; },
    up: (_, h) => {
      if (!h.far) return;
      const to = Math.min(items.length - 1, Math.max(0, Math.round((ref.current!.scrollTop - h.vy * 220) / tall())));
      turn(to);
      go(to, true);
      setTimeout(() => { delete ref.current?.dataset.held; }, 600);
    },
  });
  const keys = (e: KeyboardEvent) => {
    const by = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5, Home: -1e6, End: 1e6 }[e.key];
    const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (by) { e.preventDefault(); const to = Math.min(items.length - 1, Math.max(0, seen.current + by)); turn(to); go(to, true); }
    if (side) { e.preventDefault(); beside(side as 1 | -1); }
  };
  return (
    <div
      ref={ref} className="ds-reel" role="spinbutton" tabIndex={0} aria-label={label} aria-valuemin={Number(items[0]) || 1} aria-valuemax={Number(items.at(-1)) || items.length} aria-valuenow={Number(items[at]) || at + 1} aria-valuetext={items[at]}
      onScroll={scrolled} onKeyDown={keys} {...hand}
      onClick={(e) => { if (dragged.current) { dragged.current = false; return; } const r = ref.current!.getBoundingClientRect(); const to = Math.min(items.length - 1, Math.max(0, seen.current + Math.round((e.clientY - r.top - r.height / 2) / tall()))); turn(to); go(to, true); }}
    >
      <ul role="presentation">{items.map((x) => <li key={x} role="presentation">{x}</li>)}</ul>
    </div>
  );
}

/** Day, month and year, each turned by itself. */
export function Reels({ onDone, focus = true, ...date }: Parameters<typeof useReels>[0] & { onDone: () => void; focus?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const it = useReels(date);
  const all = () => [...box.current!.querySelectorAll<HTMLElement>('.ds-reel')];
  useEffect(() => { if (focus) all()[0]?.focus({ preventScroll: true }); }, [focus]);
  return (
    <div className="ds-reels">
      <div ref={box} className="ds-reels-row" data-order={it.reels.map((r) => r.id[0]).join('')}>
        {it.reels.map((r, i) => <Reel key={r.id} label={r.label} items={r.items} at={r.at} onTurn={(n) => it.turn(r.id, n)} onRest={it.rest} beside={(by) => all()[i + by]?.focus({ preventScroll: true })} />)}
      </div>
      <Button label="Done" fullWidth onPress={() => { it.take(); onDone(); }} />
    </div>
  );
}
