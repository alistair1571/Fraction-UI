import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { moves, play } from './motion.web';

interface Turn { at: number; from?: number; way: 1 | -1 | 0 }
/**
 * Pictures side by side, with only the one shown and its neighbours drawn. Put the box in ref, and each slot at slot * 100% inside it.
 * As at changes, the two slide as one strip, from wherever a finger left it.
 */
export function useStrip(ref: RefObject<HTMLElement | null>, at: number, count: number) {
  const [turn, setTurn] = useState<Turn>({ at, way: 0 });
  const left = useRef(0);
  if (turn.at !== at) setTurn({ at, from: turn.at, way: at > turn.at ? 1 : -1 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || turn.from === undefined) return;
    const start = left.current + turn.way * el.clientWidth;
    left.current = 0;
    el.style.transform = '';
    const run = moves(el) ? play(el, [{ transform: `translateX(${start}px)` }, { transform: 'none' }], 'move-fast') : play(el, [{ opacity: 0 }, { opacity: 1 }], 'effect');
    const done = () => setTurn((was) => (was.at === turn.at && was.from !== undefined ? { at: was.at, way: 0 } : was));
    if (run) run.finished.then(done, () => {}); else done();
    return () => run?.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once for each move
  }, [turn.at]);
  const { from, way } = turn;
  const slots = [{ n: way > 0 && from !== undefined ? from : at - 1, slot: -1 }, { n: at, slot: 0 }, { n: way < 0 && from !== undefined ? from : at + 1, slot: 1 }].filter((s) => s.n >= 0 && s.n < count);
  return {
    slots,
    /** Under a finger. Where there is nothing more it gives way less and less. */
    drag: (dx: number) => { const end = (dx > 0 && at === 0) || (dx < 0 && at === count - 1); left.current = end ? dx * 0.3 : dx; if (ref.current) ref.current.style.transform = `translateX(${left.current}px)`; },
    /** Not far enough. It goes back. */
    back: () => { const el = ref.current; const dx = left.current; left.current = 0; if (!el || !dx) return; el.style.transform = ''; play(el, [{ transform: `translateX(${dx}px)` }, { transform: 'none' }], 'touch'); },
  };
}
