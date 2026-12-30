import { useEffect, useRef, useState } from 'react';
import { least, staysFor, type PullToRefreshProps, type Stage } from './pull-to-refresh.props';

/** What the gap is doing. Fetching, then for a moment what came of it, then nothing. */
export function usePull(onRefresh: PullToRefreshProps['onRefresh']) {
  const [stage, setStage] = useState<Stage>('rest');
  const [fresh, setFresh] = useState(0);
  const live = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { live.current = true; return () => { live.current = false; clearTimeout(timer.current); }; }, []);
  const busy = stage === 'fetch' || stage === 'new' || stage === 'none' || stage === 'failed';
  const now = useRef(busy);
  now.current = busy;
  const run = async () => {
    if (now.current) return;
    now.current = true;
    setStage('fetch');
    const began = Date.now();
    let end: Stage = 'none';
    try {
      const n = await onRefresh();
      if (n) { setFresh(n); end = 'new'; }
    } catch { end = 'failed'; }
    const wait = Math.max(0, least - (Date.now() - began));
    if (!live.current) return;
    timer.current = setTimeout(() => { setStage(end); timer.current = setTimeout(() => setStage('rest'), staysFor[end]); }, wait);
  };
  return { stage, fresh, busy, run, set: (next: Stage) => { if (!now.current) setStage(next); } };
}
