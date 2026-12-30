import { useEffect, useRef, useState } from 'react';

/**
 * Asks a server after a pause in typing. The next question waits for the last answer, so an old answer can never arrive over a new one.
 */
export function useSearch(ask: ((text: string) => Promise<unknown>) | undefined, pause = 250) {
  const [state, setState] = useState<'looking' | 'failed'>();
  const latest = useRef(ask);
  const line = useRef<{ busy: boolean; next: string | undefined; timer: ReturnType<typeof setTimeout> | undefined; live: boolean }>({ busy: false, next: undefined, timer: undefined, live: true }).current;
  useEffect(() => { latest.current = ask; });
  useEffect(() => { line.live = true; return () => { line.live = false; clearTimeout(line.timer); }; }, [line]);
  const run = async (text: string) => {
    if (line.busy) { line.next = text; return; }
    line.busy = true;
    let failed = false;
    try { await latest.current?.(text); } catch { failed = true; }
    line.busy = false;
    if (!line.live) return;
    const { next } = line;
    line.next = undefined;
    if (next !== undefined && next !== text) { void run(next); return; }
    setState(failed ? 'failed' : undefined);
  };
  const search = (text: string, now = false) => {
    if (!latest.current) return;
    clearTimeout(line.timer);
    setState('looking');
    line.timer = setTimeout(() => void run(text), now ? 0 : pause);
  };
  return { state, search, stop: () => { clearTimeout(line.timer); if (!line.busy) setState(undefined); } };
}
