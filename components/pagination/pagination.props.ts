import { useEffect, useRef, useState } from 'react';

export interface PaginationProps {
  page: number;
  total: number;
  noun: string;
  onChange: (page: number) => void | Promise<void>;
  perPage?: number;
  href?: (page: number) => string;
  look?: 'pages' | 'more';
}
export const pagesOf = (total: number, perPage: number) => Math.max(1, Math.ceil(total / perPage));
/** The first and the last thing on a page. */
export const rangeOf = (page: number, total: number, perPage: number) => [Math.min(total, (page - 1) * perPage + 1), Math.min(total, page * perPage)] as const;
/** Up to seven places: the first, the last and the ones beside this page. A pair is a gap, with the pages it stands for. */
export function places(page: number, last: number): (number | [number, number])[] {
  const run = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  if (last <= 7) return run(1, last);
  if (page <= 4) return [...run(1, 5), [6, last - 1], last];
  if (page >= last - 3) return [1, [2, last - 5], ...run(last - 4, last)];
  return [1, [2, page - 2], page - 1, page, page + 1, [page + 2, last - 1], last];
}
/** Follows a change that may take time. The page that was asked for shows at once. */
export function useTurn(page: number, onChange: PaginationProps['onChange']) {
  const [going, setGoing] = useState<number>();
  const live = useRef(true);
  const turn = useRef(0);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  const go = (to: number) => {
    const wait = onChange(to);
    if (!(wait instanceof Promise)) return;
    const mine = ++turn.current;
    setGoing(to);
    // When it fails the old page shows again. Saying why is for the page that asked.
    void wait.catch(() => {}).finally(() => { if (live.current && mine === turn.current) setGoing(undefined); });
  };
  return { shown: going ?? page, busy: going !== undefined, go };
}
