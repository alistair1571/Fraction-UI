import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Glyph } from '../icon/icon.web';
import { useWords } from '../shared/letters.web';
import { Month, settle } from '../shared/month.web';
import { useGrow } from '../shared/motion.web';
import { Options } from '../shared/options.web';
import { Popup } from '../shared/popup.web';
import { Spinner } from '../shared/spinner.web';
import { nameOf, type InlineEditProps } from './inline-edit.props';
import { usePicked } from './use-picked';

/** An answer that is chosen from a list or a calendar, where it stands. */
export function Pick(props: InlineEditProps) {
  const { label, kind = 'body', takes, options = [], disabled } = props;
  const id = useId();
  const it = usePicked(props);
  const button = useRef<HTMLButtonElement>(null);
  const words = useRef<HTMLSpanElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  useGrow(under);
  useWords(words, it.words, 'roll', true);
  const chooses = takes === 'choice';
  useEffect(() => { if (chooses && !options.length) console.error('InlineEdit with takes="choice" needs options.'); }, [chooses, options.length]);
  const show = () => { if (it.state === 'saving') return; it.forget(); setAt(Math.max(0, options.findIndex((o) => o.value === it.now))); setOpen(true); button.current?.focus(); };
  const close = (back = true) => { setOpen(false); if (back) button.current?.focus(); };
  const choose = (i: number) => { const o = options[i]; if (!o) return; close(); void it.pick(o.value); };
  const keys = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (!chooses) return;
    const to = (i: number) => { if (i >= 0) setAt(i); };
    if (!open) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show(); } return; }
    const done: Record<string, () => void> = { ArrowDown: () => to(Math.min(options.length - 1, at + 1)), ArrowUp: () => to(Math.max(0, at - 1)), Home: () => to(0), End: () => to(options.length - 1), Enter: () => choose(at), ' ': () => choose(at) };
    if (e.key === 'Tab') close();
    else if (done[e.key]) { e.preventDefault(); done[e.key]!(); }
    else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      const now = Date.now();
      typed.current = { text: now - typed.current.at < 700 ? typed.current.text + e.key.toLowerCase() : e.key.toLowerCase(), at: now };
      to(options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text)));
    }
  };
  const Tag = kind === 'title' ? 'h1' : kind === 'heading' ? 'h2' : 'div';
  const empty = !it.now || undefined;
  return (
    <div className="ds-edit" data-kind={kind} data-takes={takes} onKeyDown={keys} onBlur={(e) => { if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close(false); }}>
      <Tag className="ds-edit-tag">
        {disabled ? <span className="ds-edit-box" data-empty={empty}>{it.words}</span> : (
          <button
            ref={button} className="ds-edit-box" type="button" data-empty={empty} data-saving={it.state === 'saving' || undefined}
            aria-label={`${nameOf(label, 'Change')}, ${it.words || 'empty'}`} aria-haspopup={chooses ? 'listbox' : 'dialog'} aria-expanded={open}
            aria-controls={open && chooses ? `${id}-list` : undefined} aria-activedescendant={open && chooses ? `${id}-${at}` : undefined} aria-describedby={it.error ? `${id}-error` : undefined}
            role={chooses ? 'combobox' : undefined} onClick={() => (open ? close() : show())}
          >
            <span ref={words} className="ds-edit-text ds-words">{it.words}</span><span className="ds-edit-mark">&#8288;{it.state === 'saving' ? <Spinner /> : it.state === 'saved' ? <span key="saved" className="ds-edit-saved"><Glyph name="check" size="sm" /></span> : <Glyph name={chooses ? 'expand' : 'calendar'} size="sm" />}</span>
          </button>
        )}
      </Tag>
      {open && (chooses
        ? <Popup anchor={button} onClose={close} className="ds-edit-list" onMouseDown={(e) => e.preventDefault()}><Options id={id} name={label} items={options.map((o) => ({ ...o, on: o.value === it.now }))} at={at} onAt={setAt} onPick={choose} /></Popup>
        : <Popup anchor={button} onClose={close} role="dialog" aria-label={label} className="ds-date-panel"><Month focus value={it.now || null} locale="en-GB" onClose={close} onPick={(day) => { setTimeout(() => { close(); void it.pick(day); }, settle(button.current)); }} /></Popup>)}
      <div ref={under} className="ds-edit-under"><span role="alert">{it.error && <span className="ds-edit-error" id={`${id}-error`}><Glyph name="error" size="sm" />{it.error}</span>}</span></div>
      <span className="ds-hidden" role="status">{it.said}</span>
    </div>
  );
}
