'use client';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { moves, play, timing } from '../shared/motion.web';
import './skeleton.css';
import { waits, widths, type SkeletonProps } from './skeleton.props';

const bar = (width: string) => <span className="ds-skeleton-line" style={{ '--ds-width': width } as CSSProperties} />;

function Blocks({ label, shape = 'rows', count = 3, picture, over }: SkeletonProps & { over?: boolean }) {
  const total = shape === 'figure' ? 1 : count;
  const ref = useRef<HTMLDivElement>(null);
  // What takes its place fades in quickly, if the blocks had been seen.
  useLayoutEffect(() => {
    const el = ref.current!;
    if (over) return;
    const box = el.parentElement;
    return () => {
      if (!box || getComputedStyle(el).opacity === '0') return;
      const had = new Set(box.children);
      queueMicrotask(() => { if (!el.isConnected && box.isConnected) for (const x of box.children) if (!had.has(x)) play(x, [{ opacity: 0 }, { opacity: 1 }], 'effect'); });
    };
  }, [over]);
  return (
    <div ref={ref} className="ds-skeleton" data-shape={shape}>
      {Array.from({ length: total }, (_, i) => (
        <div className="ds-skeleton-item" key={i} style={{ '--ds-nth': i } as CSSProperties}>
          {/* Empty, so there is nothing to read. Busy sits here and not around the label, which it could keep from being announced. */}
          <span className="ds-skeleton-blocks" aria-busy="true">
            {shape === 'rows' ? <>
              {picture && <span className="ds-skeleton-picture" />}
              <span className="ds-skeleton-body"><span className="ds-skeleton-row">
                <span className="ds-skeleton-pair">{bar(widths[i % widths.length]!)}{bar('26%')}</span>
                {bar('3rem')}
              </span></span>
            </> : bar(shape === 'figure' ? '8rem' : i === total - 1 && total > 1 ? '60%' : '100%')}
          </span>
          {/* Read at once. Seen only if the wait is long, in place of the first line. */}
          {i === 0 && <span className="ds-skeleton-label" role="status">{label}</span>}
        </div>
      ))}
    </div>
  );
}

interface Box { left: number; top: number; width: number; height: number }
/** Every line of words in the content, and every picture, where the eye would see it. */
function wordsIn(box: Element): { lines: Box[]; pictures: Box[] } {
  const at = box.getBoundingClientRect();
  const spot = (r: DOMRect): Box => ({ left: r.left - at.left, top: r.top - at.top, width: r.width, height: r.height });
  const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const lines: Box[] = [];
  while (walk.nextNode()) {
    const node = walk.currentNode as Text;
    if (!node.data.trim() || node.parentElement!.closest('.ds-hidden, .ds-avatar, button')) continue;
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) if (r.width > 1) lines.push(spot(r));
  }
  return { lines, pictures: [...box.querySelectorAll('.ds-avatar')].map((x) => spot(x.getBoundingClientRect())) };
}
/** Each block moves to the words it stood for. Those with nothing to turn into fade. */
function turn(held: HTMLElement, content: HTMLElement): number {
  const at = held.getBoundingClientRect();
  const { lines, pictures } = wordsIn(content);
  const time = timing(held, 'enter-small'), fade = timing(held, 'effect-fast');
  const go = (el: Element, frames: Keyframe[], { ms, curve }: { ms: number; curve: string }, delay = 0) => { el.animate(frames, { duration: ms, easing: curve, delay, fill: 'both' }); };
  const near = (list: Box[], x: number, y: number) => {
    let best = -1, far = Infinity;
    list.forEach((b, i) => { const down = Math.abs(b.top + b.height / 2 - y); const away = Math.abs(b.left - x) + 4 * down; if (down < b.height && away < far) { best = i; far = away; } });
    return best < 0 ? undefined : list.splice(best, 1)[0];
  };
  for (const old of held.querySelectorAll<HTMLElement>('.ds-skeleton-line, .ds-skeleton-picture')) {
    const r = old.getBoundingClientRect();
    const round = old.matches('.ds-skeleton-picture');
    const bone = document.createElement('i');
    bone.className = 'ds-skeleton-bone';
    if (round) bone.dataset.round = '';
    const tall = round ? r.height : parseFloat(getComputedStyle(old).fontSize) * 0.7;
    const from: Box = { left: r.left - at.left, top: r.top - at.top + (r.height - tall) / 2, width: r.width, height: tall };
    const to = near(round ? pictures : lines, from.left, from.top + tall / 2);
    held.append(bone);
    const frame = (b: Box, opacity: number) => ({ left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px`, opacity });
    if (to) { const end = round ? to : { ...to, top: to.top + (to.height - tall) / 2, height: tall }; go(bone, [frame(from, 1), frame(end, 1)], time); go(bone, [{ opacity: 1 }, { opacity: 0 }], fade, time.ms); } else go(bone, [frame(from, 1), frame(from, 0)], fade);
  }
  play(content, [{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], 'enter-small', 1.5);
  return time.ms + fade.ms;
}

/** Blocks that hold a place. With the content inside, they turn into it once it is ready. */
export function Skeleton({ children, ready = false, ...rest }: SkeletonProps) {
  const [was, setWas] = useState(ready);
  const [leaving, setLeaving] = useState(false);
  const held = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const began = useRef(0);
  if (was !== ready) { setWas(ready); setLeaving(ready); }
  useEffect(() => { if (!ready) began.current = Date.now(); }, [ready]);
  useLayoutEffect(() => {
    const el = held.current;
    if (!leaving || !el) return;
    // They were never seen, so there is nothing to turn.
    seen.current = Date.now() - began.current > waits.blocks && !!el.animate;
    if (!seen.current) { setLeaving(false); return; }
    const box = content.current!;
    const ms = moves(el) ? turn(el, box) : (play(box, [{ opacity: 0 }, { opacity: 1 }], 'effect'), 0);
    const timer = setTimeout(() => setLeaving(false), ms);
    return () => clearTimeout(timer);
  }, [leaving]);
  if (children === undefined) return <Blocks {...rest} />;
  return (
    <div className="ds-skeleton-around" aria-busy={!ready || undefined}>
      {ready && <div ref={content}>{children}</div>}
      {(!ready || leaving) && <div ref={held} className="ds-skeleton-held" data-leaving={leaving || undefined} aria-hidden={leaving || undefined}><Blocks {...rest} over /></div>}
    </div>
  );
}
