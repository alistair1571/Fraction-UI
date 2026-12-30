import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { play } from './motion.web';

/** Opens and closes with its height, like Fold, but what is closed is not drawn at all. What is open from the start does not perform. */
export function Unfold({ open, children }: { open: boolean; children: () => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(open);
  const was = useRef(open);
  if (open && !drawn) setDrawn(true);
  useLayoutEffect(() => {
    const el = ref.current;
    if (was.current === open || !el) return;
    was.current = open;
    const from = el.offsetHeight;
    el.getAnimations?.().forEach((a) => a.cancel());
    const full = `${el.scrollHeight}px`;
    const part = open ? (from < el.scrollHeight ? `${from}px` : '0px') : `${from}px`;
    const run = play(el, open ? [{ height: part, opacity: 0, overflow: 'clip' }, { height: full, opacity: 1, overflow: 'clip' }] : [{ height: part, opacity: 1, overflow: 'clip' }, { height: '0px', opacity: 0, overflow: 'clip' }], open ? 'move' : 'move-fast');
    if (open) return;
    if (run) run.finished.then(() => setDrawn(false), () => {}); else setDrawn(false);
  }, [open]);
  return drawn ? <div ref={ref} inert={!open} aria-hidden={!open || undefined}>{children()}</div> : null;
}
