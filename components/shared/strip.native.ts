import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';
import { animate } from './motion.native';
import { useTokens } from './provider.native';

/** Pictures side by side, with one in view and the next ones ready. A press on one far away brings it in from its side, without passing the ones between. */
export function useStrip(at: number, count: number, wide: number) {
  const t = useTokens();
  const x = useRef(new Animated.Value(0)).current;
  const last = useRef(at);
  const held = useRef(0);
  const [old, setOld] = useState<{ n: number; slot: number }>();
  useLayoutEffect(() => {
    if (last.current === at) return;
    const way = Math.sign(at - last.current);
    if (Math.abs(at - last.current) > 1 && last.current < count) setOld({ n: last.current, slot: -way });
    last.current = at;
    const from = held.current + way * wide;
    held.current = 0;
    if (t.reducedMotion || !wide) { x.setValue(0); setOld(undefined); return; }
    x.setValue(from);
    const move = animate(x, 0, t, 'move', { layout: true });
    move.start(({ finished }) => { if (finished) setOld(undefined); });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when another is in view
  }, [at]);
  useEffect(() => () => x.stopAnimation(), [x]);
  const slots = [-1, 0, 1].flatMap((slot) => { const n = old?.slot === slot ? old.n : at + slot; return n >= 0 && n < count ? [{ n, slot }] : []; });
  return {
    x, slots,
    /** Past the first and the last it gives, but less and less. */
    drag: (dx: number) => { held.current = (dx > 0 && at === 0) || (dx < 0 && at === count - 1) ? dx * 0.3 : dx; x.setValue(held.current); },
    back: () => { held.current = 0; animate(x, 0, t, 'touch', { layout: true }).start(); },
  };
}
