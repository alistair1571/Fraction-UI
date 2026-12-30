import { useRef } from 'react';
import './roll.css';

/**
 * A figure whose changed digits roll into place: up when it rises, down when it falls.
 * It is for the eye. Whatever holds it must say the value to a screen reader in one piece.
 */
export function Roll({ text, value }: { text: string; value: number }) {
  const was = useRef({ value, way: '' });
  if (value !== was.current.value) was.current = { value, way: value > was.current.value ? 'up' : 'down' };
  const letters = [...text];
  return (
    <span className="ds-roll" data-way={was.current.way || undefined} aria-hidden="true">
      {/* Counted from the end, so the units stay the units when a digit is added in front. */}
      {letters.map((c, i) => <span key={`${letters.length - i}${c}`} className="ds-roll-one">{c}</span>)}
    </span>
  );
}
