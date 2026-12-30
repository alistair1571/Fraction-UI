import { useEffect, useId, useRef, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { Button } from '../button/button.web';
import type { Story } from './clock';
import { useMoved } from './motion.web';
import './story.css';

/** It stops when nobody can see it. */
export function useAway(ref: RefObject<HTMLElement | null>, story: Story) {
  const now = useRef(story);
  now.current = story;
  useEffect(() => {
    const el = ref.current;
    const stop = () => { if (now.current.playing) now.current.stop(); };
    const hidden = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', hidden);
    const watch = el && typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([x]) => { if (x && !x.isIntersecting) stop(); }) : undefined;
    if (el) watch?.observe(el);
    return () => { document.removeEventListener('visibilitychange', hidden); watch?.disconnect(); };
  }, [ref]);
}

export function Play({ story, label }: { story: Story; label: string }) {
  return <span className="ds-scene-play"><Button size="sm" variant="secondary" fullWidth icon={story.playing ? 'pause' : 'play'} label={story.playing ? 'Pause' : 'Play'} about={label} onPress={story.press} /></span>;
}

/** The frame around every picture that explains something: its name, what stands beside it, and Play. */
export function Frame({ label, beside, story, plays = !!story, children }: { label: string; beside?: ReactNode; story?: Story; plays?: boolean; children: ReactNode }) {
  const id = useId();
  const ref = useRef<HTMLElement>(null);
  const idle = useRef<Story>({ clock: { ms: -1, listen: () => () => {} }, playing: false, press() {}, stop() {}, show() {}, rest() {} });
  useAway(ref, story ?? idle.current);
  return (
    <figure ref={ref} className="ds-scene" aria-labelledby={id}>
      <div className="ds-scene-head"><strong className="ds-scene-name" id={id}>{label}</strong>{beside}{story && plays && <Play story={story} label={label} />}</div>
      {children}
    </figure>
  );
}
/** A press on the picture while it plays holds it there. */
export const holds = (story: Story) => ({ onClickCapture: (e: MouseEvent) => { if (!story.playing) return; e.stopPropagation(); story.stop(); } });

/** One sentence of several. All of them have their room from the start, so nothing under them moves as they change. */
export function Said({ texts, at, quiet }: { texts: ReactNode[]; at: number; /** It is read somewhere else. */ quiet?: boolean }) {
  const moved = useMoved(at);
  return (
    <div className="ds-scene-said" data-moved={moved || undefined}>
      {texts.map((x, i) => <p key={i} data-on={i === at || undefined} aria-hidden={i !== at || undefined}>{x}</p>)}
      {!quiet && <span className="ds-hidden" role="status">{moved ? texts[at] : ''}</span>}
    </div>
  );
}
