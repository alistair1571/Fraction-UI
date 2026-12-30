'use client';
import { useEffect, useRef } from 'react';
import './checkbox.css';
import { Glyph } from '../icon/icon.web';
import { useMoved } from '../shared/motion.web';

/** The box of a Checkbox, for a place that already says what it is about. */
export function Tick({ name, on, mixed = false, onPress }: { name: string; on: boolean; mixed?: boolean; onPress: (far: boolean) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const far = useRef(false);
  const moved = useMoved(`${on}${mixed}`);
  useEffect(() => { if (ref.current) ref.current.indeterminate = mixed; });
  return (
    <span className="ds-check ds-tick" data-moved={moved || undefined}>
      <span className="ds-check-mark">
        <input ref={ref} className="ds-check-box" type="checkbox" aria-label={name} checked={on} onClick={(e) => { far.current = e.shiftKey; }} onChange={() => { onPress(far.current); far.current = false; }} />
        {mixed ? <span className="ds-check-dash" /> : on && <Glyph name="check" size="sm" />}
      </span>
    </span>
  );
}
