import { useEffect, useRef, useState } from 'react';
import type { NumberFieldProps } from './number-field.props';

/** 0.1 + 0.2 is not 0.3 to a computer. No more decimals than the step has. */
const exact = (n: number, step: number) => Number(n.toFixed((String(step).split('.')[1] ?? '').length));

/** The number, the text while it is being typed, and buttons that repeat faster the longer they are held. */
export function useNumber({ value, onChange, min = 0, max = Infinity, step = 1, add, disabled }: NumberFieldProps, onLimit?: () => void) {
  const [draft, setDraft] = useState<string | null>(null);
  const [said, setSaid] = useState('');
  const now = useRef({ value, onChange });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { now.current = { value, onChange }; });
  useEffect(() => () => clearTimeout(timer.current), []);
  const hold = (n: number) => exact(Math.min(max, Math.max(min, n)), step);
  const set = (n: number | null) => { if (n === now.current.value) return; now.current.value = n; now.current.onChange(n); };
  const by = (n: number) => {
    if (disabled) return false;
    setDraft(null);
    const was = now.current.value;
    const next = was === null ? hold(n > 0 ? min : Number.isFinite(max) ? max : min) : hold(was + n * step);
    if (next === was) { onLimit?.(); return false; }
    set(next);
    return true;
  };
  const stop = () => { clearTimeout(timer.current); timer.current = undefined; setSaid(String(now.current.value ?? '')); };
  const start = (n: 1 | -1) => {
    clearTimeout(timer.current);
    if (!by(n)) return;
    let wait = 500;
    // Held down it stops at one, so nothing is taken out by accident.
    const again = () => { if ((add && n < 0 && (now.current.value ?? 0) <= 1) || !by(n)) return; wait = wait === 500 ? 130 : Math.max(35, wait * 0.9); timer.current = setTimeout(again, wait); };
    timer.current = setTimeout(again, wait);
  };
  return {
    text: draft ?? (value === null ? '' : String(value)), typing: draft !== null, said,
    low: value !== null && value <= min, high: value !== null && value >= max,
    by, start, stop, to: (n: number) => { if (Number.isFinite(n)) { setDraft(null); set(hold(n)); } },
    type: (text: string) => {
      const clean = text.replace(',', '.').replace(/[^\d.-]/g, '');
      setDraft(clean);
      if (clean === '') { set(null); return; }
      const n = Number(clean);
      // Only what is allowed is passed on. 1 on the way to 12 may be too low, and that is no mistake yet.
      if (Number.isFinite(n) && hold(n) === n) set(n);
    },
    leave: () => {
      if (draft === null) return;
      const n = Number(draft);
      setDraft(null);
      if (draft === '' || !Number.isFinite(n)) return;
      if (hold(n) !== n) setSaid(`Changed to ${hold(n)}, the ${n > max ? 'highest' : n < min ? 'lowest' : 'nearest'} allowed`);
      set(hold(n));
    },
  };
}
