import { useEffect, useRef, useState, type RefObject } from 'react';
import { useHand } from '../shared/hand.web';
import { perStep, stepped, type By } from './numbers';

/** The words in front of a number, as a handle. Right is more. A press only goes to the number. */
export function Scrub({ id, prefix, value, onChange, by, field }: { id: string; prefix: string; value: string; onChange: (value: string) => void; by: By; field: RefObject<HTMLInputElement | null> }) {
  const run = useRef<HTMLElement>(null);
  const [held, setHeld] = useState(false);
  const now = useRef(value);
  useEffect(() => { now.current = value; });
  const left = useRef(0);
  const gone = useRef(0);
  const hand = useHand({
    down: () => { left.current = 0; },
    move: (e, h) => {
      left.current += h.mx;
      if (!h.far) return;
      setHeld(true);
      const steps = Math.trunc(left.current / perStep);
      if (!steps) return;
      left.current -= steps * perStep;
      const next = stepped(now.current, steps * (e.shiftKey ? 10 : 1), by);
      // At a limit nothing is saved up, so that turning back starts at once.
      if (next === now.current) { left.current = 0; return; }
      now.current = next;
      gone.current += steps * perStep;
      run.current?.style.setProperty('--ds-run', `${gone.current}px`);
      onChange(next);
    },
    up: (_, h) => { setHeld(false); if (!h.far) { field.current?.focus(); field.current?.select(); } },
  });
  return (
    <>
      <span className="ds-input-scrub" id={id} data-held={held || undefined} onClick={(e) => e.stopPropagation()} {...hand}>{prefix}</span>
      <i ref={run} className="ds-input-run" aria-hidden="true" />
    </>
  );
}
