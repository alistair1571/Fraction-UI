import { useEffect, useRef, useState } from 'react';

export interface StatusDotProps {
  label: string;
  tone?: 'muted' | 'positive' | 'caution' | 'negative';
  count?: number | undefined;
}
/** Under this it says nothing. */
export const fewest = 5;
/** 128, 1.2k, 14k, 1.4m. Rounded down, so it never says more than there are. */
export function rounded(n: number): string {
  const [by, end] = n < 1000 ? [1, ''] : n < 1e6 ? [1000, 'k'] : [1e6, 'm'];
  const x = n / by;
  return `${by > 1 && x < 10 ? Math.floor(x * 10) / 10 : Math.floor(x)}${end}`;
}
/** The figure to show: a new one every ten seconds at most. The last one stays for a minute after they stop coming. */
export function useCount(count: number | undefined, every = 10000, stay = 60000): number | undefined {
  const [shown, setShown] = useState(count);
  const at = useRef(0);
  useEffect(() => {
    if (count === shown) return;
    const now = Date.now();
    at.current ||= now;
    const wait = count === undefined ? stay : shown === undefined ? 0 : Math.max(0, at.current + every - now);
    const timer = setTimeout(() => { at.current = Date.now(); setShown(count); }, wait);
    return () => clearTimeout(timer);
  }, [count, shown, every, stay]);
  return shown === undefined || shown < fewest ? undefined : shown;
}
