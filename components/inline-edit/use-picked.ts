import { useEffect, useRef, useState } from 'react';
import { short } from '../date-picker/dates';
import type { InlineEditProps } from './inline-edit.props';

/** One press picks an answer and saves it. If it is refused the old one comes back, with why. */
export function usePicked({ label, value, onSave, takes, options = [], show, placeholder }: InlineEditProps) {
  const [sent, setSent] = useState<{ value: string; from: string } | null>(null);
  const [state, setState] = useState<'saving' | 'saved'>();
  const [error, setError] = useState('');
  const live = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { live.current = true; return () => { live.current = false; clearTimeout(timer.current); }; }, []);
  // What was just saved shows until the page gives the new value.
  if (sent && state !== 'saving' && value !== sent.from) setSent(null);
  const now = sent?.value ?? value;
  const wordsOf = (x: string) => (!x ? placeholder ?? '' : takes === 'date' ? (show ? show(x) : short(x, 'en-GB')) : options.find((o) => o.value === x)?.label ?? x);
  const pick = async (next: string) => {
    if (state === 'saving') return;
    setError('');
    if (next === now) return;
    clearTimeout(timer.current);
    setSent({ value: next, from: value });
    setState('saving');
    let answer: true | string;
    try { answer = await onSave(next); } catch { answer = 'That did not save. Try again'; }
    if (!live.current) return;
    if (answer !== true) { setState(undefined); setSent(null); setError(answer); return; }
    setState('saved');
    timer.current = setTimeout(() => setState(undefined), 1600);
  };
  return { now, words: wordsOf(now), state, error, pick, forget: () => setError(''), said: state === 'saving' ? `Saving ${label}` : state === 'saved' ? `${label} saved` : '' };
}
