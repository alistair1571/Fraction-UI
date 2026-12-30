'use client';
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { moves } from '../shared/motion.web';
import { Dust, type From } from './dust.web';
import { spotIn } from '../shared/field.web';
import './spoiler.css';
import { nameOf, type SpoilerProps } from './spoiler.props';

export function Spoiler({ children, about, block = false, shown, onShown }: SpoilerProps) {
  const [own, setOwn] = useState(false);
  const is = shown ?? own;
  const box = useRef<HTMLElement>(null), words = useRef<HTMLElement>(null);
  const from = useRef<From>(undefined);
  const [near, setNear] = useState(false);
  /** Whether there is dust. It stays while it blows away. */
  const [dust, setDust] = useState(!is);
  const [was, setWas] = useState(is);
  const [said, setSaid] = useState('');
  const changed = useRef(false);
  if (was !== is) { setWas(is); if (!is) setDust(true); }
  // The dust is only made when it is about to be seen.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') { setNear(true); return; }
    const watch = new IntersectionObserver(([x]) => { if (x!.isIntersecting) { setNear(true); watch.disconnect(); } }, { rootMargin: '200px' });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!changed.current) { changed.current = true; return; }
    if (!is) { setSaid(''); return; }
    if (!moves(box.current!)) setDust(false);
    // Said once, and taken away so that it is not met again in the text.
    setSaid(words.current!.textContent?.trim() || [...words.current!.querySelectorAll('img')].map((x) => x.alt).join(', ') || about);
    const timer = setTimeout(() => setSaid(''), 1500);
    return () => clearTimeout(timer);
  }, [is]);
  const turn = (e?: MouseEvent) => {
    from.current = e?.detail ? spotIn(box.current!.querySelector('canvas') ?? box.current!, e) : undefined;
    setOwn(!is);
    onShown?.(!is);
  };
  const keys = (e: KeyboardEvent) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (!e.repeat) turn(); } };
  const over = near && dust && <Dust box={box} words={words} block={block} seed={about.length} shown={is} from={from} came={changed.current} onGone={() => setDust(false)} />;
  const status = said && <span className="ds-hidden" role="status">{said}</span>;
  if (block) return (
    <div ref={box as never} className="ds-spoiler" data-block="" data-hides={!is || undefined} data-about={about}>
      <div ref={words as never} className="ds-spoiler-words" aria-hidden={!is || undefined} inert={!is}>{children}</div>
      {over}
      <button type="button" className="ds-spoiler-press" aria-label={nameOf(about, is)} onClick={turn}>{!is && <span className="ds-spoiler-about">{about}</span>}</button>
      <span role="status" className="ds-hidden">{said}</span>
    </div>
  );
  return (
    <>
      <span ref={box} className="ds-spoiler" role="button" tabIndex={0} data-hides={!is || undefined} data-about={about} aria-label={is ? undefined : nameOf(about, false)} onClick={turn} onKeyDown={keys}>
        <span ref={words} className="ds-spoiler-words" aria-hidden={!is || undefined}>{children}</span>
        {is && <span className="ds-hidden">. Press to hide</span>}
        {over}
      </span>
      {status}
    </>
  );
}
