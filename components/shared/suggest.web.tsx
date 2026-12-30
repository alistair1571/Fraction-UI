import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import type { Field } from '../form-field/field-context';
import { Glyph } from '../icon/icon.web';
import '../input/input.css';
import { useGrow } from './motion.web';
import { Options, nextFree, type Item } from './options.web';
import { Popup } from './popup.web';
import { Spinner } from './spinner.web';
import './suggest.css';

export interface SuggestProps {
  field: Field | null; label: string | undefined;
  /** What the field says, and what is being typed. query is null until someone types. */
  text: string; query: string | null; onType: (text: string) => void;
  items: Item[]; onPick: (item: Item) => void | 'stay'; onClear?: () => void;
  /** The line to start on, when it is neither the first match nor the chosen one. */
  start?: number; open: boolean; onOpen: (open: boolean) => void;
  /** Focus has gone elsewhere. */
  onLeave: () => void; /** 'close' means that the key was the answer. */ onKey?: (e: KeyboardEvent) => void | 'close';
  busy?: boolean; stale?: boolean; note?: ReactNode; head?: ReactNode; before?: ReactNode; lines?: number; invalid?: boolean; several?: boolean; placeholder?: string | undefined; disabled?: boolean | undefined;
  input?: InputHTMLAttributes<HTMLInputElement>; /** Drawn without a list, as plain text to type. */ bare?: boolean; /** The list only comes with typing, so there is no chevron. */ quiet?: boolean; icon?: ReactNode;
}

/** A field with a list that follows what is typed. On a phone the list and a field of its own come from the bottom, so the keyboard covers neither. */
export function Suggest(p: SuggestProps) {
  const own = useId();
  const box = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLInputElement>(null);
  const top = useRef<HTMLInputElement>(null);
  const [small, setSmall] = useState(false);
  const [mark, setMark] = useState({ key: '', at: -1 });
  useGrow(box);
  // A new search starts on its first line. A new line under the pointer is kept until then.
  const key = `${p.open} ${p.query ?? ''} ${p.several ? '' : p.items.map((x) => x.value).join(' ')}`;
  const at = mark.key === key ? Math.min(mark.at, p.items.length - 1) : p.start !== undefined ? p.start : p.query ? nextFree(p.items, 0, 1) : p.items.findIndex((x) => x.on);
  const setAt = (i: number) => { if (i >= 0) setMark({ key, at: i }); };
  const name = p.field?.label ?? p.label;
  const shown = p.open && !p.bare;

  const show = () => { if (p.disabled || p.bare || p.open) return; setSmall(window.matchMedia?.('(max-width: 599.98px)').matches ?? false); p.onOpen(true); };
  const close = (back = true) => { p.onOpen(false); if (back) main.current?.focus({ preventScroll: true }); };
  const pick = (i: number) => {
    const item = p.items[i];
    if (!item || item.disabled) return;
    setAt(i);
    if (p.onPick(item) !== 'stay') close();
    else (small ? top : main).current?.focus({ preventScroll: true });
  };
  useEffect(() => { if (shown && small) top.current?.focus(); }, [shown, small]);

  const keys = (e: KeyboardEvent) => {
    if (p.disabled || e.nativeEvent.isComposing) return;
    if (p.onKey?.(e) === 'close') { e.preventDefault(); p.onLeave(); close(); return; }
    if (e.defaultPrevented || p.bare || !(e.target instanceof HTMLInputElement)) return;
    if (!p.open) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show(); } return; }
    const go = (i: number) => { e.preventDefault(); setAt(i); };
    if (e.key === 'ArrowDown') go(nextFree(p.items, at + 1, 1));
    else if (e.key === 'ArrowUp') go(nextFree(p.items, at < 0 ? p.items.length - 1 : at - 1, -1));
    else if (e.key === 'PageDown') go(nextFree(p.items, Math.min(p.items.length - 1, at + 8), -1));
    else if (e.key === 'PageUp') go(nextFree(p.items, Math.max(0, at - 8), 1));
    else if (e.key === 'Enter') { e.preventDefault(); if (p.items[at]) pick(at); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); p.onLeave(); close(); }
    else if (e.key === 'Tab') { if (small) e.preventDefault(); p.onLeave(); close(small); }
  };

  const combo = { role: 'combobox', autoComplete: 'off', autoCorrect: 'off', spellCheck: false, 'aria-autocomplete': 'list', 'aria-expanded': shown, 'aria-controls': shown ? `${own}-list` : undefined, 'aria-activedescendant': shown && p.items[at] ? `${own}-${at}` : undefined } as const;
  const value = p.query ?? p.text;
  return (
    <div className="ds-suggest" onKeyDown={keys} onBlur={(e) => { if (e.currentTarget.contains(e.relatedTarget)) return; if (!e.relatedTarget && !document.hasFocus()) return; p.onLeave(); if (p.open) close(false); }}>
      <div
        ref={box}
        className="ds-input"
        data-tags={p.before ? true : undefined}
        data-invalid={p.invalid || p.field?.error ? true : undefined}
        data-off={p.disabled || undefined}
        style={p.lines ? { '--ds-lines': p.lines } as object : undefined}
        onClick={(e) => { if ((e.target as Element).closest('button')) return; main.current?.focus(); show(); }}
      >
        {p.icon}
        {p.before}
        <input
          {...(p.bare ? { autoComplete: 'off' } : combo)}
          {...p.input}
          ref={main}
          id={p.field?.id ?? own}
          className="ds-input-control"
          type="text"
          value={small && shown ? p.text : value}
          // The field in the panel takes the keyboard.
          readOnly={small && shown}
          placeholder={p.placeholder}
          disabled={p.disabled}
          aria-label={p.field ? undefined : p.label}
          aria-describedby={p.field?.describedBy}
          aria-invalid={p.invalid || p.field?.error ? true : undefined}
          aria-required={p.field?.required || undefined}
          onFocus={(e) => { if (!p.before) e.target.select(); }}
          onChange={(e) => { p.onType(e.target.value); show(); }}
        />
        {!p.bare && (!p.quiet || p.busy) && <span className="ds-suggest-end" data-open={shown || undefined}>{p.busy ? <Spinner /> : <Glyph name="expand" />}</span>}
      </div>
      {shown && (
        <Popup anchor={box} onClose={() => { p.onLeave(); close(false); }} className="ds-suggest-panel" onMouseDown={(e) => { if (!(e.target instanceof HTMLInputElement)) e.preventDefault(); }} {...(small ? { role: 'dialog', 'aria-label': name } : {})}>
          {small && (
            <div className="ds-suggest-top">
              <Glyph name="search" />
              <input {...combo} ref={top} className="ds-input-control" type="text" inputMode={p.input?.inputMode} enterKeyHint={p.input?.enterKeyHint} aria-label={name} placeholder={p.placeholder ?? 'Search'} value={p.query ?? ''} onChange={(e) => p.onType(e.target.value)} />
              {p.busy && <Spinner />}
              {p.several && <button className="ds-suggest-done" type="button" onClick={() => { p.onLeave(); close(); }}>Done</button>}
            </div>
          )}
          {p.head}
          {p.items.length > 0 && <Options id={own} name={name} items={p.items} at={at} onAt={setAt} onPick={pick} several={p.several} />}
          {p.note && <div className="ds-options-note">{p.note}</div>}
        </Popup>
      )}
    </div>
  );
}

/** Says something a moment after people stop, so that a screen reader is not interrupted at every key. */
export function Say({ words, after = 700 }: { words: string; after?: number }) {
  const [said, setSaid] = useState('');
  useEffect(() => { const timer = setTimeout(() => setSaid(words), after); return () => clearTimeout(timer); }, [words, after]);
  return <span className="ds-hidden" role="status">{said}</span>;
}
