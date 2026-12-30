import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Glyph } from '../icon/icon.web';
import { Options } from '../shared/options.web';
import { Popup } from '../shared/popup.web';
import { Roll } from '../shared/roll.web';
import { toggled, type FilterToolbarProps, type FilterValue } from './filter-toolbar.props';
import { takesOne } from './rules';

type Filter = NonNullable<FilterToolbarProps['filters']>[number];
export type Change = (next: FilterValue, from?: { key: string; box: DOMRect }) => void;

/** One filter: a button that opens a list with ticks. Focus stays on the button, and the arrows move through the list. */
export function One({ filter, value, change, words, fresh, onDone }: { filter: Filter; value: FilterValue; change: Change; /** As the last part of a sentence it reads as its answer. */ words?: string; /** It has just been added, so it opens. */ fresh?: boolean; onDone?: () => void }) {
  const id = useId();
  const control = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(!!fresh);
  const [at, setAt] = useState(0);
  const typed = useRef({ text: '', at: 0 });
  const on = value.on[filter.id] ?? [];
  const options = filter.options ?? [];
  const single = takesOne(filter);
  useEffect(() => { if (fresh) control.current?.focus(); }, [fresh]);
  const shut = () => { setOpen(false); onDone?.(); };
  const close = () => { control.current?.focus(); shut(); };
  const show = () => { setAt(Math.max(0, options.findIndex((o) => on.includes(o.value)))); setOpen(true); control.current?.focus(); };
  const pick = (i: number) => {
    const o = options[i];
    if (!o) return;
    const box = document.getElementById(`${id}-${i}`)?.getBoundingClientRect();
    change(toggled(value, { ...filter, one: single }, o.value), box && !on.includes(o.value) ? { key: `${filter.id}:${o.value}`, box } : undefined);
    if (single) close();
  };
  const keys = (e: KeyboardEvent) => {
    const go = (to: number) => { e.preventDefault(); setAt(Math.max(0, Math.min(options.length - 1, to))); };
    if (!open) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show(); } return; }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'Tab') close();
    else if (e.key === 'ArrowDown') go(at + 1);
    else if (e.key === 'ArrowUp') go(at - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(options.length - 1);
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(at); }
    else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : '') + e.key.toLowerCase(), at: now };
      const found = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (found >= 0) go(found);
    }
  };
  return (
    <span className="ds-filter" onKeyDown={keys} onBlur={(e) => { if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) shut(); }}>
      <button ref={control} className={words === undefined ? 'ds-filter-button' : 'ds-rule-part'} type="button" role="combobox" data-open={open || undefined} data-on={on.length ? true : undefined} aria-label={words !== undefined ? `${filter.label}, ${words || 'choose'}` : on.length ? `${filter.label}, ${on.length} on` : filter.label} aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? `${id}-list` : undefined} aria-activedescendant={open ? `${id}-${at}` : undefined} onClick={() => (open ? close() : show())}>
        {words !== undefined ? words || <span className="ds-rule-none">Choose</span> : <>
          {filter.label}
          {on.length > 0 && <span className="ds-filter-count"><Roll text={String(on.length)} value={on.length} /></span>}
          <Glyph name="expand" />
        </>}
      </button>
      {open && (
        <Popup anchor={control} onClose={shut} onMouseDown={(e) => e.preventDefault()}>
          <Options id={id} name={filter.label} several={!single} at={at} onAt={setAt} onPick={pick} items={options.map((o) => ({ value: o.value, label: o.label, on: on.includes(o.value), ...(o.count === undefined ? {} : { detail: String(o.count) }) }))} />
        </Popup>
      )}
    </span>
  );
}
