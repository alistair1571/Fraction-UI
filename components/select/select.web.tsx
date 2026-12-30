'use client';
import { useContext, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { FieldContext } from '../form-field/field-context';
import { Glyph } from '../icon/icon.web';
import '../input/input.css';
import { useWords } from '../shared/letters.web';
import { Options, nextFree } from '../shared/options.web';
import { Popup } from '../shared/popup.web';
import { plain, searchAbove } from './match';
import './select.css';
import type { SelectProps } from './select.props';

export function Select({ value, onChange, options, label, placeholder = 'Choose one', disabled }: SelectProps) {
  const field = useContext(FieldContext);
  const own = useId();
  const box = useRef<HTMLDivElement>(null);
  const control = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const words = useRef<HTMLSpanElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(-1);
  if (!field && !label) console.error('Select needs a FormField around it, or a label.');

  const name = field?.label ?? label;
  const chosen = options.find((o) => o.value === value);
  useWords(words, chosen?.label ?? placeholder, 'roll');
  const searchable = options.length > searchAbove;
  const shown = query ? options.filter((o) => plain(`${o.label} ${o.detail ?? ''}`).includes(plain(query))) : options;
  const free = (from: number, step: 1 | -1, list = shown) => nextFree(list, from, step);

  const show = () => {
    if (disabled) return;
    const now = options.findIndex((o) => o.value === value);
    setQuery('');
    setAt(now >= 0 ? now : free(0, 1, options));
    setOpen(true);
    // Safari does not focus a button when it is pressed.
    control.current?.focus();
  };
  const close = (back = true) => { setOpen(false); if (back) control.current?.focus(); };
  const choose = (i: number) => {
    const o = shown[i];
    if (!o || o.disabled) return;
    close();
    if (o.value !== value) onChange(o.value);
  };
  useEffect(() => { if (open && searchable) search.current?.focus(); }, [open, searchable]);

  const jump = (letter: string) => {
    const now = Date.now();
    const text = now - typed.current.at < 700 ? typed.current.text + letter : letter;
    typed.current = { text, at: now };
    // The same letter again moves to the next match. Otherwise the letters spell a name.
    const same = [...text].every((c) => c === text[0]);
    const want = plain(same ? text[0]! : text);
    const from = Math.max(0, same ? at + 1 : at);
    const order = [...options.keys()].map((i) => (i + from) % options.length);
    const found = order.find((i) => !options[i]!.disabled && plain(options[i]!.label).startsWith(want));
    if (found !== undefined) setAt(found);
  };
  const move = (to: number) => { if (to >= 0) setAt(to); };
  const keys = (e: KeyboardEvent) => {
    if (disabled || e.nativeEvent.isComposing) return;
    const writing = e.target === search.current;
    const letter = !writing && e.key.length === 1 && e.key !== ' ' && !e.metaKey && !e.ctrlKey && !e.altKey;
    if (!open) {
      if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key) && !letter) return;
      e.preventDefault();
      show();
      if (letter && !searchable) jump(e.key);
      return;
    }
    const done: Record<string, () => void> = {
      ArrowDown: () => move(free(at + 1, 1)),
      ArrowUp: () => move(free(at - 1, -1)),
      PageDown: () => move(free(Math.min(shown.length - 1, at + 8), -1)),
      PageUp: () => move(free(Math.max(0, at - 8), 1)),
      Enter: () => choose(at),
      ...(writing ? {} : { Home: () => move(free(0, 1)), End: () => move(free(shown.length - 1, -1)), ' ': () => choose(at) }),
    };
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'Tab') close();
    else if (done[e.key]) { e.preventDefault(); done[e.key]!(); }
    else if (letter) { e.preventDefault(); jump(e.key); }
  };

  const list = `${own}-list`;
  const current = open && shown[at] ? `${own}-${at}` : undefined;
  const items = <Options id={own} name={name} items={shown.map((o) => ({ ...o, on: o.value === value }))} at={at} onAt={setAt} onPick={choose} />;
  return (
    <div className="ds-select" onKeyDown={keys} onBlur={(e) => { if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close(false); }}>
      <div ref={box} className="ds-input ds-select-box" data-invalid={field?.error ? true : undefined} data-off={disabled || undefined} data-open={open || undefined}>
        <button
          ref={control}
          className="ds-input-control ds-select-control"
          type="button"
          role="combobox"
          id={field?.id ?? own}
          disabled={disabled}
          aria-label={field ? undefined : label}
          aria-describedby={field?.describedBy}
          aria-invalid={field?.error ? true : undefined}
          aria-required={field?.required || undefined}
          aria-haspopup={searchable ? 'dialog' : 'listbox'}
          aria-expanded={open}
          aria-controls={open ? (searchable ? `${own}-panel` : list) : undefined}
          aria-activedescendant={searchable ? undefined : current}
          onClick={() => (open ? close() : show())}
        >
          <span ref={words} className="ds-select-value ds-words" data-empty={chosen ? undefined : true}>{chosen?.label ?? placeholder}</span>
          <Glyph name="expand" />
        </button>
      </div>
      {open && (
        // Keeps focus where it is when the list itself is pressed.
        <Popup over anchor={box} onClose={close} onMouseDown={(e) => { if (e.target !== search.current) e.preventDefault(); }} {...(searchable ? { role: 'dialog', id: `${own}-panel`, 'aria-label': name } : {})}>
          {/* The field, as it was, at the top of what it has become. The real one is under it and still has the focus. */}
          <div className="ds-select-head" aria-hidden="true" onClick={() => close()}><span className="ds-select-value" data-empty={chosen ? undefined : true}>{chosen?.label ?? placeholder}</span><Glyph name="expand" /></div>
          {searchable && (
            <div className="ds-select-search">
              <Glyph name="search" />
              <input ref={search} className="ds-input-control" type="text" role="combobox" autoComplete="off" autoCorrect="off" spellCheck={false} aria-label="Search" aria-expanded aria-autocomplete="list" aria-controls={list} aria-activedescendant={current} value={query} onChange={(e) => { setQuery(e.target.value); setAt(0); }} />
            </div>
          )}
          {items}
          {searchable && <div role="status">{shown.length ? null : <p className="ds-options-note">{`Nothing matches “${query}”`}</p>}</div>}
        </Popup>
      )}
    </div>
  );
}
