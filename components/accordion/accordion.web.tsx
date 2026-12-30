'use client';
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { FormField } from '../form-field/form-field.web';
import { Glyph } from '../icon/icon.web';
import { Input } from '../input/input.web';
import { Fold as Room } from '../shared/fold.web';
import { play } from '../shared/motion.web';
import { Say } from '../shared/say.web';
import { slug } from '../shared/slug';
import './accordion.css';
import type { AccordionProps } from './accordion.props';

function Fold({ title, value, level, start, address, want, children }: { title: string; value?: string; level: 2 | 3 | 4; start: boolean; /** Where a link to this one leads. */ address?: string; /** Opened or shut from outside, as something is looked for. */ want?: boolean | undefined; children: ReactNode }) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(start);
  // Only what people open moves. What starts open is simply there.
  const [moved, setMoved] = useState(false);
  const Heading = `h${level}` as const;
  const going = useRef<Animation>(undefined);
  const [closing, setClosing] = useState(false);
  const set = (on: boolean) => {
    going.current?.cancel();
    const el = ref.current!;
    const run = on ? undefined : play(el, [{ height: `${el.offsetHeight}px`, opacity: 1, overflow: 'clip' }, { height: '0px', opacity: 0, overflow: 'clip' }], 'move-fast');
    // It stays shut until the text is out of the way, so nothing flashes.
    run?.effect?.updateTiming({ fill: 'forwards' });
    going.current = run;
    if (run) void run.finished.then(() => setClosing(false), () => {});
    setClosing(!!run);
    setMoved(true);
    setOpen(on);
  };
  const now = useRef({ set, open });
  now.current = { set, open };
  useEffect(() => { if (want !== undefined && want !== now.current.open) now.current.set(want); }, [want]);
  // A link to this question opens it, from this page or another.
  useEffect(() => {
    if (!address) return;
    const come = () => {
      if (decodeURIComponent(location.hash.slice(1)) !== address) return;
      setOpen(true);
      ref.current!.parentElement!.scrollIntoView({ block: 'nearest' });
    };
    come();
    addEventListener('hashchange', come);
    return () => removeEventListener('hashchange', come);
  }, [address]);
  // Closed text can still be found with the browser's own search, which then opens it.
  useLayoutEffect(() => { if (open || closing) return; ref.current?.setAttribute('hidden', 'until-found'); going.current?.cancel(); }, [open, closing]);
  useEffect(() => {
    const el = ref.current!;
    const found = () => setOpen(true);
    el.addEventListener('beforematch', found);
    return () => el.removeEventListener('beforematch', found);
  }, []);
  return (
    <div className="ds-fold" id={address} data-open={open || undefined}>
      <Heading className="ds-fold-title">
        <button className="ds-fold-press" type="button" aria-expanded={open} aria-controls={id} onClick={() => set(!open)}>
          <span className="ds-fold-name">{title}</span>{' '}
          {value && <span className="ds-fold-value">{value}</span>}
          <Glyph name="expand" />
        </button>
      </Heading>
      <div ref={ref} className="ds-fold-body" id={id} data-moved={(moved && open) || undefined} hidden={!open && !closing} inert={closing}>
        <div className="ds-fold-content"><div className="ds-fold-inner">{children}</div></div>
      </div>
    </div>
  );
}

/** Marks the words that were looked for, without touching the content. A browser that cannot do it only leaves them unmarked. */
function mark(name: string, box: HTMLElement, words: string) {
  const all = (CSS as { highlights?: Map<string, unknown> }).highlights;
  if (!all || typeof Highlight === 'undefined') return;
  all.delete(name);
  if (!words) return;
  const found: Range[] = [];
  const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    const text = node.textContent!.toLowerCase();
    for (let i = text.indexOf(words); i >= 0; i = text.indexOf(words, i + words.length)) {
      const range = new Range();
      range.setStart(node, i);
      range.setEnd(node, i + words.length);
      found.push(range);
    }
  }
  all.set(name, new Highlight(...found));
}

export function Accordion({ items, level = 3, startOpen = [], title, more, find = false }: AccordionProps) {
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  // The words of each one as they are on the page, so anything that can be read can be found.
  const [hits, setHits] = useState<{ here: boolean; inside: boolean }[]>();
  const whole = !!title || find;
  const words = query.trim().toLowerCase();
  const look = (text: string) => {
    setQuery(text);
    const to = text.trim().toLowerCase();
    setHits([...list.current!.querySelectorAll<HTMLElement>('.ds-fold')].map((f) => {
      const inside = !!to && f.querySelector('.ds-fold-inner')!.textContent!.toLowerCase().includes(to);
      return { inside, here: !to || inside || f.querySelector('.ds-fold-press')!.textContent!.toLowerCase().includes(to) };
    }));
  };
  useEffect(() => { if (!find) return; mark('ds-find', list.current!, words); return () => mark('ds-find', list.current ?? document.body, ''); }, [find, words]);
  const none = hits?.every((h) => !h.here) ?? false;
  const left = hits?.filter((h) => h.here).length ?? items.length;
  const folds = (
    <div ref={list} className="ds-accordion" data-find={find || undefined}>
      {items.map((x, i) => {
        const fold = <Fold key={x.title} title={x.title} {...(x.value ? { value: x.value } : {})} {...(whole ? { address: slug(x.title) } : {})} level={level} start={startOpen.includes(i)} want={hits?.[i]?.inside}>{x.content}</Fold>;
        return find ? <Room key={x.title} open={hits?.[i]?.here ?? true}>{fold}</Room> : fold;
      })}
    </div>
  );
  if (!whole) return folds;
  return (
    <div className="ds-questions">
      <div className="ds-questions-in" data-title={title ? true : undefined}>
        {title && <Say title={title}>{more && <div className="ds-questions-more">Not here? {more}</div>}</Say>}
        <div className="ds-questions-main">
          {find && <FormField label="Find a question" optional={false}><Input type="search" value={query} onChange={look} /></FormField>}
          {folds}
          {find && <div className="ds-questions-none" role="status">{none ? <p>No question has those words. {more}</p> : words ? <span className="ds-hidden">{left} of {items.length} questions</span> : null}</div>}
        </div>
      </div>
    </div>
  );
}
