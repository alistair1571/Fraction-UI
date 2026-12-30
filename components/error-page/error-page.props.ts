import { useEffect, useRef, useState } from 'react';

export interface ErrorPageProps {
  kind: 'missing' | 'closed' | 'broken' | 'offline' | 'paused';
  title?: string;
  detail?: string;
  action?: { label: string; href?: string; onPress?: () => Promise<boolean | void> };
  other?: { label: string; href: string };
  reference?: string;
}
const start = { label: 'Go to the start', href: '/' };
const again = { label: 'Try again' };
export const words: Record<ErrorPageProps['kind'], { title: string; detail: string; action: NonNullable<ErrorPageProps['action']> }> = {
  missing: { title: 'We cannot find that page', detail: 'It may have moved, or the link may be cut short.', action: start },
  closed: { title: 'You cannot see this page', detail: 'Someone who can see it needs to share it with you.', action: start },
  broken: { title: 'This page is not working', detail: 'The fault is ours, not yours. Try again in a moment.', action: again },
  offline: { title: 'You are offline', detail: 'This page comes back by itself when you are connected.', action: again },
  paused: { title: 'We are working on this', detail: 'It will be back soon. There is nothing you need to do.', action: again },
};
export const back = { title: 'Back online', after: 1400 } as const;
const clock = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
/** Tries again, and says when it did not help. reload is what to do when the page gave nothing. */
export function useAgain({ kind, action }: ErrorPageProps, reload: () => void) {
  const [failed, setFailed] = useState('');
  const [online, setOnline] = useState(false);
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  const press = async () => {
    if (!action?.onPress) { reload(); return; }
    setFailed('');
    let worked: boolean | void;
    try { worked = await action.onPress(); } catch { worked = false; }
    if (live.current && worked !== true) setFailed(kind === 'closed' ? 'That was not sent. Try again.' : `Still not working at ${clock()}`);
    return worked;
  };
  const now = useRef(press);
  useEffect(() => { now.current = press; });
  // It says so first, and then the page comes back by itself.
  const connected = useRef(() => {});
  connected.current = () => { if (kind !== 'offline' || online) return; setFailed(''); setOnline(true); };
  useEffect(() => {
    if (!online) return;
    const timer = setTimeout(() => { void now.current().then((worked) => { if (live.current && worked !== true) setOnline(false); }); }, back.after);
    return () => clearTimeout(timer);
  }, [online]);
  return { failed, online, press, connected };
}
