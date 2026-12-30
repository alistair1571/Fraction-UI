import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import { moves, play, timing } from './motion.web';
import { keep, type Word } from './kept';
import './rewrite.css';

/** Words that are in both sentences stay, or slide to where they are now. The rest fade out before the new ones come in. */
export function Rewrite({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [words, setWords] = useState<{ text: string; list: Word[] }>(() => ({ text, list: keep([], text) }));
  const was = useRef<Map<string, DOMRect>>(undefined);
  const all = () => [...ref.current!.querySelectorAll<HTMLElement>('[data-id]')];
  useLayoutEffect(() => {
    if (text === words.text) return;
    const el = ref.current!, box = el.getBoundingClientRect();
    was.current = new Map(all().map((w) => [w.dataset.id!, w.getBoundingClientRect()]));
    const next = keep(words.list, text), stays = new Set(next.map((w) => String(w.id)));
    if ('animate' in el) for (const w of all()) {
      if (stays.has(w.dataset.id!)) continue;
      const at = was.current.get(w.dataset.id!)!, ghost = document.createElement('i');
      ghost.className = 'ds-rewrite-gone';
      ghost.textContent = w.textContent;
      ghost.style.cssText = `left:${at.left - box.left}px;top:${at.top - box.top}px`;
      el.append(ghost);
      const run = play(ghost, [{ opacity: 1 }, { opacity: 0 }], 'effect-fast');
      if (run) run.finished.finally(() => ghost.remove()).catch(() => {}); else ghost.remove();
    }
    setWords({ text, list: next });
  }, [text]);
  useLayoutEffect(() => {
    const before = was.current;
    was.current = undefined;
    if (!before || !('animate' in ref.current!)) return;
    for (const w of all()) {
      const old = before.get(w.dataset.id!), now = w.getBoundingClientRect();
      if (old) { if (moves(w) && (Math.abs(old.left - now.left) > 0.5 || Math.abs(old.top - now.top) > 0.5)) play(w, [{ transform: `translate(${old.left - now.left}px, ${old.top - now.top}px)` }, { transform: 'none' }], 'move-fast'); continue; }
      const { ms, curve } = timing(w, 'effect');
      w.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: curve, delay: 100, fill: 'backwards' });
    }
  }, [words]);
  return <p ref={ref} className="ds-rewrite" aria-hidden="true">{words.list.map((w) => (w.text === '\n' ? <br key={w.id} /> : <Fragment key={w.id}><span data-id={w.id}>{w.text}</span>{' '}</Fragment>))}</p>;
}
