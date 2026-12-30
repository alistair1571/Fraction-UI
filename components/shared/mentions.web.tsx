import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { Avatar } from '../avatar/avatar.web';
import { pieces } from '../combobox/find';
import { asked, fits, idsIn, parts, put, whole, type Named } from './named';
import './mentions.css';
import { Near, type Spot } from './near.web';
import { Options, type Item } from './options.web';
import { Say } from './suggest.web';

/** People as lines of a list, with the letters that match standing out. */
export const lines = (people: readonly Named[], query: string): Item[] => people.map((p) => ({
  value: p.id, label: p.name, detail: p.detail, lead: <Avatar size="sm" name={p.name} {...(p.src ? { src: p.src } : {})} />,
  ...(query ? { marked: pieces(p.name, query).map((x, i) => (x.on ? <b key={i}>{x.text}</b> : x.text)) } : {}),
}));

/** The list of people at the caret. */
export function People({ id, at, found, query, on, onAt, onPick }: { id: string; at: Spot; found: readonly Named[]; query: string; on: number; onAt: (i: number) => void; onPick: (i: number) => void }) {
  return <Near at={at} className="ds-mention-list"><Options id={id} name="People to name" items={lines(found, query)} at={on} onAt={onAt} onPick={onPick} /></Near>;
}

/**
 * Names in a textarea. The words stay plain text. A copy of them lies behind the field, letter for letter, and draws a ground behind each name.
 * Put back and the textarea in a .ds-mention-field, list anywhere, and give keys the first look at each key.
 */
export function useMentions({ field, value, people, onChange, onMentions }: { field: RefObject<HTMLTextAreaElement | null>; value: string; people: readonly Named[] | undefined; onChange: (value: string) => void; onMentions?: ((ids: string[]) => void) | undefined }) {
  const id = useId();
  const back = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<{ from: number; query: string }>();
  const [on, setOn] = useState(0);
  const [spot, setSpot] = useState<Spot>();
  const [fresh, setFresh] = useState(-1);
  const caret = useRef<number>(undefined);
  const found = people && open ? fits(people, open.query, value) : [];
  const shown = found.length > 0 && !!spot;

  // The caret goes where the change left it, once the new words are in the field.
  useLayoutEffect(() => {
    if (caret.current === undefined || !field.current) return;
    field.current.setSelectionRange(caret.current, caret.current);
    caret.current = undefined;
  }, [value, field]);
  // Said again only when who is named changes.
  const told = people ? idsIn(value, people).join('\n') : '';
  const tell = useRef(onMentions);
  useEffect(() => { tell.current = onMentions; });
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; if (!told) return; } tell.current?.(told ? told.split('\n') : []); }, [told]);
  useLayoutEffect(() => {
    const el = field.current;
    const copy = back.current;
    if (!el || !copy) return;
    const same = () => { copy.style.width = `${el.clientWidth}px`; copy.scrollTop = el.scrollTop; };
    same();
    el.addEventListener('scroll', same);
    const watch = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(same);
    watch?.observe(el);
    return () => { el.removeEventListener('scroll', same); watch?.disconnect(); };
  }, [field, value, !people]);

  const look = () => {
    const el = field.current;
    if (!people?.length || !el) return;
    const now = el.selectionStart === el.selectionEnd ? asked(el.value, el.selectionStart) : undefined;
    if (now?.query !== open?.query) setOn(0);
    setOpen(now);
    if (!now || !back.current) return;
    // The same place in the copy says where in the window the @ is.
    const walk = document.createTreeWalker(back.current, NodeFilter.SHOW_TEXT);
    let left = now.from;
    for (let node = walk.nextNode() as Text | null; node; node = walk.nextNode() as Text | null) {
      if (left < node.length) {
        const range = document.createRange();
        range.setStart(node, left);
        range.setEnd(node, left + 1);
        const r = range.getBoundingClientRect?.() ?? el.getBoundingClientRect();
        setSpot({ x: r.left, top: r.top, bottom: r.bottom });
        return;
      }
      left -= node.length;
    }
    const r = el.getBoundingClientRect();
    setSpot({ x: r.left, top: r.top, bottom: r.bottom });
  };
  // The copy has the new words only after it is drawn.
  useLayoutEffect(() => { if (people?.length && document.activeElement === field.current) look(); }, [value]);

  const pick = (i: number) => {
    const el = field.current;
    const one = found[i];
    if (!open || !one || !el) return;
    const next = put(value, open.from, el.selectionStart, one.name);
    caret.current = next.caret;
    setFresh(open.from);
    setOpen(undefined);
    onChange(next.text);
    el.focus();
  };
  return {
    back: people ? <div ref={back} className="ds-mention-back" aria-hidden="true">{parts(value, people).map((x) => (x.name ? <mark key={x.from} data-fresh={x.from === fresh || undefined}>{x.text}</mark> : <span key={x.from}>{x.text}</span>))}{'\u200b'}</div> : null,
    list: people ? <>{shown && <People id={id} at={spot!} found={found} query={open!.query} on={on} onAt={setOn} onPick={pick} />}<Say words={shown ? `${found.length} ${found.length === 1 ? 'person' : 'people'}` : ''} /></> : null,
    /** Goes on the textarea. */
    field: people ? { 'aria-autocomplete': 'list', 'aria-controls': shown ? `${id}-list` : undefined, 'aria-activedescendant': shown ? `${id}-${on}` : undefined, onSelect: look, onBlur: () => setOpen(undefined) } as const : {},
    /** Gives the words to keep: a name that lost a letter goes whole. */
    typed: (now: string) => { const gone = whole(value, now, people); if (gone) caret.current = gone.caret; setFresh(-1); return gone ? gone.text : now; },
    /** True when the key belonged to the list. */
    keys: (e: KeyboardEvent): boolean => {
      if (!shown || e.nativeEvent.isComposing) return false;
      const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
      if (step) setOn((on + step + found.length) % found.length);
      else if ((e.key === 'Enter' && !e.shiftKey) || e.key === 'Tab') pick(on);
      else if (e.key === 'Escape') setOpen(undefined);
      else return false;
      e.preventDefault();
      e.stopPropagation();
      return true;
    },
  };
}
