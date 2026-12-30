import { useState } from 'react';
import type { TagInputProps } from './tag-input.props';

const address = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const alike = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** The text being typed and the answers already given. */
export function useTags({ value, onChange, type = 'text', check, max }: TagInputProps) {
  const [text, setText] = useState('');
  const [lit, setLit] = useState(false);
  const [said, setSaid] = useState('');
  const full = max !== undefined && value.length >= max;
  const wrong = (x: string) => (type === 'email' && !address.test(x) ? `${x} is not an email address` : undefined) ?? check?.(x);
  const add = (typed: string): boolean => {
    const parts = typed.split(type === 'email' ? /[,;\s]+/ : /[,;\n\t]+/).map((x) => x.trim()).filter(Boolean);
    const next = [...value];
    let again = '';
    for (const x of parts) { const there = next.find((y) => alike(x, y)); if (there) again = there; else if (max === undefined || next.length < max) next.push(x); }
    const added = next.length - value.length;
    setText('');
    setLit(false);
    if (added) onChange(next);
    if (parts.length) setSaid(added > 1 ? `${added} added` : added ? `${next.at(-1)} added` : again ? `${again} is there already` : '');
    return !added && !!again;
  };
  const remove = (x: string) => { setLit(false); setSaid(`${x} removed`); onChange(value.filter((y) => y !== x)); };
  return {
    text, lit, said, full, wrong, add, remove,
    /** Takes text as it is typed. A comma, or a pasted list, finishes an answer. True when it was there already. */
    type: (next: string): boolean => { setLit(false); if (/[,;\n\t]/.test(next) || (type === 'email' && /\S\s+/.test(next))) return add(next); if (!full || next.length < text.length) setText(next); return false; },
    back: () => { if (text || !value.length) return false; if (lit) remove(value.at(-1)!); else { setLit(true); setSaid(`${value.at(-1)}. Press Backspace again to remove`); } return true; },
    /** Puts a wrong answer back where it can be corrected. */
    correct: (x: string) => { onChange(value.filter((y) => y !== x)); setText(x); },
    problem: value.map(wrong).find(Boolean),
  };
}
