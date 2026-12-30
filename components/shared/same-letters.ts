import { useRef, type ReactNode } from 'react';

/** The words in children, or undefined when there is more than words in them. */
export function plainOf(x: ReactNode): string | undefined {
  if (typeof x === 'string' || typeof x === 'number') return String(x);
  if (x === null || x === undefined || typeof x === 'boolean') return '';
  if (!Array.isArray(x)) return undefined;
  const all = x.map(plainOf);
  return all.includes(undefined) ? undefined : all.join('');
}
const figure = (x: string) => /\d/.test(x);
const amount = (x: string) => parseFloat(x.replace(/[−–]/g, '-').replace(/[^\d.-]/g, '')) || 0;
/** Figures, and one or two words. Anything longer changes at once. */
export const rolls = (a: string, b: string) => (figure(a) && figure(b)) || [a, b].every((x) => x.trim().split(/\s+/).length <= 2);
/** Up for more and down for less. Words go by whether they were here before. */
export const wayOf = (a: string, b: string, way: 1 | -1): 1 | -1 => (figure(a) && figure(b) ? (amount(b) < amount(a) ? -1 : 1) : way);

/**
 * For each letter of the new words, where it stood in the old ones, or -1 when it is new.
 * Figures are counted from the end, so the units stay the units. Words keep the longest run of letters that both have.
 */
export function pairsOf(from: string, to: string): number[] {
  const a = [...from], b = [...to];
  const out = b.map(() => -1);
  if (figure(from) && figure(to)) {
    for (let i = 1; i <= Math.min(a.length, b.length); i++) if (a[a.length - i] === b[b.length - i]) out[b.length - i] = a.length - i;
    // The sign in front stays in front, even when a digit is added after it.
    for (let i = 0; i < Math.min(a.length, b.length) && a[i] === b[i] && !/\d/.test(a[i]!); i++) if (!out.includes(i) && out[i] === -1) out[i] = i;
    return out;
  }
  const best = Array.from({ length: a.length + 1 }, () => Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) best[i]![j] = a[i] === b[j] ? best[i + 1]![j + 1]! + 1 : Math.max(best[i + 1]![j]!, best[i]![j + 1]!);
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) out[j++] = i++;
    else if (best[i + 1]![j]! >= best[i]![j + 1]!) i++;
    else j++;
  }
  return out;
}

/** Remembers the words that have been shown, so that going back to some of them moves the other way. */
export function useTrail() {
  const seen = useRef<string[]>([]);
  return (from: string, to: string): 1 | -1 => {
    const list = seen.current;
    if (list[list.length - 1] !== from) list.push(from);
    const at = list.lastIndexOf(to);
    if (at >= 0) { list.length = at + 1; return -1; }
    list.push(to);
    if (list.length > 20) list.shift();
    return 1;
  };
}
