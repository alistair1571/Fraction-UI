import { useLayoutEffect, useRef, useState } from 'react';
import './picture.css';

interface One { src: string; alt: string; state: 'waiting' | 'here' | 'came' | 'failed' }
/**
 * A picture in a place that is already there. It fills it, or fits inside it.
 * Another src crosses over from the last one, and the last one stays until the new one is ready.
 */
export function Picture({ src, alt, lost = alt, fit = 'cover', bare, soon, onReady, onFail }: { src: string; alt: string; /** Said in its place if it is lost, where alt is empty because something else says it. */ lost?: string; fit?: 'cover' | 'contain'; /** No grey behind it. */ bare?: boolean; /** The largest thing on the page. */ soon?: boolean; onReady?: () => void; onFail?: () => void }) {
  const [now, setNow] = useState<One>({ src, alt, state: 'here' });
  const [old, setOld] = useState<One>();
  const img = useRef<HTMLImageElement>(null);
  if (now.src !== src) { if (now.state !== 'failed' && now.state !== 'waiting') setOld(now); setNow({ src, alt, state: 'waiting' }); }
  const set = (state: One['state']) => { setNow((was) => (was.src === src ? { ...was, state } : was)); if (state === 'failed') { setOld(undefined); onFail?.(); } else if (state !== 'waiting') onReady?.(); };
  // It may have come before React did.
  useLayoutEffect(() => { const el = img.current; if (!el) return; if (el.complete && el.naturalWidth) { if (now.state === 'waiting') set('came'); else onReady?.(); } else if (!el.complete && now.state === 'here') setNow((was) => ({ ...was, state: 'waiting' })); }, [src]);
  return (
    <span className="ds-picture" data-fit={fit} data-bare={bare || undefined}>
      {old && <img key={old.src} src={old.src} alt="" aria-hidden="true" draggable={false} />}
      {now.state === 'failed'
        ? <span className="ds-picture-words">{lost}</span>
        : <img key={now.src} ref={img} src={now.src} alt={alt} data-state={now.state} loading={soon ? 'eager' : 'lazy'} {...(soon ? { fetchPriority: 'high' as const } : {})} decoding="async" draggable={false} onLoad={() => { if (now.state === 'waiting') set('came'); }} onError={() => set('failed')} onAnimationEnd={() => setOld(undefined)} />}
    </span>
  );
}
