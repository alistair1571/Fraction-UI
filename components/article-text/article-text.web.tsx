'use client';
import { Children, cloneElement, createContext, Fragment, isValidElement, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { Avatar } from '../avatar/avatar.web';
import { useCopied } from '../copy-button/copy-button.props';
import { Glyph } from '../icon/icon.web';
import { Link } from '../link/link.web';
import '../shared/carry.css';
import { moves, play, timing } from '../shared/motion.web';
import { wordsOf } from '../shared/words';
import { TableOfContents } from '../table-of-contents/table-of-contents.web';
import './article-text.css';
import { addresses, partsOf, when, type ArticleNoteProps, type ArticlePictureProps, type ArticleTextProps, type Part } from './article-text.props';

/** Whether there is room in the margin for notes. */
const Room = createContext(true);

/** A heading with its own address, and a small sign beside it that copies it. */
function Head({ level, id, children }: { level: 2 | 3; id: string; children: ReactNode }) {
  const Heading = `h${level}` as const;
  const [state, copy] = useCopied(async () => { await navigator.clipboard.writeText(`${location.href.split('#')[0]}#${id}`); });
  return (
    <div className="ds-article-head">
      <Heading id={id}>{children}</Heading>
      <button type="button" aria-label={`Copy the address of ${wordsOf(children)}`} data-state={state} onClick={copy}><Glyph name={state === 'copied' ? 'check' : 'link'} size="sm" /></button>
      <span className="ds-hidden" role="status">{state === 'copied' ? 'Address copied' : state === 'failed' ? 'It could not be copied' : ''}</span>
    </div>
  );
}

/** Puts the addresses on headings that are elements. Those that come as plain HTML get theirs once they are on the page. */
function withHeads(node: ReactNode, give: () => string | undefined): ReactNode {
  return Children.map(node, (x) => {
    if (!isValidElement<{ children?: ReactNode; id?: string }>(x)) return x;
    if (x.type === Fragment) return cloneElement(x as ReactElement<{ children?: ReactNode }>, {}, withHeads(x.props.children, give));
    return x.type === 'h2' || x.type === 'h3' ? <Head level={x.type === 'h2' ? 2 : 3} id={give()!}>{x.props.children}</Head> : x;
  });
}

export function ArticleText({ children, title, intro, by, date, minutes, contents = false }: ArticleTextProps) {
  const root = useRef<HTMLElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(true);
  const own = partsOf(children);
  const [found, setFound] = useState<Part[]>([]);
  const ids = own.flatMap((p) => [p.id, ...(p.under ?? []).map((u) => u.id)]);
  let n = 0;
  useLayoutEffect(() => {
    const el = root.current!;
    const look = () => setRoom(getComputedStyle(el.firstElementChild!).getPropertyValue('--ds-room').trim() !== '0');
    look();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(look);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  // Writing from a system arrives as HTML, so its headings are found on the page.
  useLayoutEffect(() => {
    if (own.length) return;
    const give = addresses([...document.querySelectorAll('[id]')].map((x) => x.id));
    const parts: Part[] = [];
    for (const h of words.current!.querySelectorAll<HTMLElement>('h2, h3')) {
      h.id ||= give(h.textContent ?? '');
      const part = { id: h.id, label: h.textContent ?? '' };
      const last = parts.at(-1);
      if (h.tagName === 'H3' && last) (last.under ??= []).push(part); else parts.push(part);
    }
    setFound((was) => (JSON.stringify(was) === JSON.stringify(parts) ? was : parts));
  });
  const parts = own.length ? own : found;
  const about = when(date, minutes);
  return (
    <article ref={root} className="ds-article" data-contents={(contents && parts.length > 0) || undefined}>
      <div className="ds-article-in">
        {title && (
          <header className="ds-article-top">
            <h1>{title}</h1>
            {intro && <p className="ds-article-intro">{intro}</p>}
            {(by || about) && (
              <div className="ds-article-by">
                {by && <Avatar name={by.name} size="lg" {...(by.photo ? { src: by.photo } : {})} />}
                <p>{by && <><b>{by.href ? <Link href={by.href}>{by.name}</Link> : by.name}</b>{' '}</>}{about && <small>{about}</small>}</p>
              </div>
            )}
          </header>
        )}
        {contents && parts.length > 0 && <div className="ds-article-contents"><TableOfContents items={parts} label="In this article" /></div>}
        <Room.Provider value={room}><div ref={words} className="ds-article-words">{withHeads(children, () => ids[n++])}</div></Room.Provider>
      </div>
    </article>
  );
}

export function ArticleNote({ children }: ArticleNoteProps) {
  const id = useId();
  const room = useContext(Room);
  const [lit, setLit] = useState(false);
  const [open, setOpen] = useState(false);
  const on = { onPointerEnter: () => setLit(true), onPointerLeave: () => setLit(false) };
  return (
    <span className="ds-article-note" data-lit={lit || undefined} data-open={open || undefined}>
      {/* Keeps the number on the line of the word before it. */}
      {'\u2060'}<button type="button" aria-label="Side note" aria-describedby={room ? id : undefined} aria-expanded={room ? undefined : open} aria-controls={room ? undefined : id} {...on} onFocus={() => setLit(true)} onBlur={() => setLit(false)} onClick={() => setOpen(!open)} />
      <span className="ds-article-aside" id={id} role="note" {...on}>{children}</span>
    </span>
  );
}

interface Place { left: number; top: number; width: number; height: number }
const px = (p: Place): Keyframe => ({ left: `${p.left}px`, top: `${p.top}px`, width: `${p.width}px`, height: `${p.height}px` });

export function ArticlePicture({ src, alt, caption, wide = false }: ArticlePictureProps) {
  const small = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const large = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const leaving = useRef(false);
  const place = (): Place => { const r = small.current!.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; };
  /** As large as it fits, in its own shape. */
  const filled = (): Place => {
    const img = small.current!.querySelector('img')!;
    const shape = (img.naturalWidth || 3) / (img.naturalHeight || 2);
    const width = Math.min(innerWidth * 0.94, innerHeight * 0.92 * shape);
    return { width, height: width / shape, left: (innerWidth - width) / 2, top: (innerHeight - width / shape) / 2 };
  };
  useEffect(() => {
    if (!open) return;
    const el = dialog.current!;
    leaving.current = false;
    el.showModal();
    const fit = () => Object.assign(large.current!.style, px(filled()));
    fit();
    const calm = !moves(el);
    const from = px(place());
    if (calm) play(large.current!, [{ opacity: 0 }, { opacity: 1 }], 'effect');
    else { small.current!.style.visibility = 'hidden'; play(large.current!, [from, px(filled())], 'move'); }
    addEventListener('resize', fit);
    return () => { removeEventListener('resize', fit); if (small.current) small.current.style.visibility = ''; };
  }, [open]);
  const shut = () => {
    const el = dialog.current;
    if (!el || leaving.current) return;
    leaving.current = true;
    el.dataset.leaving = '';
    const run = moves(el) ? play(large.current!, [px(filled()), px(place())], 'move-fast') : play(large.current!, [{ opacity: 1 }, { opacity: 0 }], 'effect');
    run?.effect?.updateTiming({ fill: 'forwards' });
    let over = false;
    const end = () => { if (over) return; over = true; clearTimeout(timer); el.close(); setOpen(false); small.current?.focus(); };
    // The timer is for a tab in the background, where animations stand still.
    const timer = setTimeout(end, run ? timing(el, 'move').ms + 300 : 0);
    void run?.finished.then(end, end);
  };
  return (
    <figure className="ds-article-picture" data-wide={wide || undefined}>
      <button ref={small} type="button" aria-label={`Open the picture: ${alt}`} onClick={() => setOpen(true)}><img src={src} alt="" loading="lazy" decoding="async" /></button>
      {caption && <figcaption>{caption}</figcaption>}
      {open && <dialog ref={dialog} className="ds-article-full" aria-label={alt} onCancel={(e) => { e.preventDefault(); shut(); }} onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(); } }} onClick={shut}><button ref={large} type="button" aria-label="Close the picture"><img src={src} alt={alt} /></button></dialog>}
    </figure>
  );
}
