import { useEffect, useId, useRef, useState, type RefObject } from 'react';
import { find, pieces } from '../combobox/find';
import { Glyph } from '../icon/icon.web';
import { Options, nextFree, type Item } from './options.web';
import { Popup } from './popup.web';
import './suggest.css';

/** A long list that opens from a button, with a field on top that narrows it. */
export function Narrow({ anchor, name, placeholder, items, chosen, onPick, onClose }: { anchor: RefObject<HTMLElement | null>; name: string; placeholder: string; items: Item[]; chosen?: string; onPick: (value: string) => void; onClose: (back: boolean) => void }) {
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  useEffect(() => { field.current?.focus(); }, []);
  // What stands apart, such as New team, is always there.
  const shown = [...find(items.filter((x) => !x.apart) as { value: string; label: string; detail?: string }[], query.replace('+', '')), ...items.filter((x) => x.apart)] as Item[];
  return (
    <Popup anchor={anchor} onClose={() => onClose(false)} role="dialog" aria-label={name} className="ds-suggest-panel" onMouseDown={(e) => { if (e.target !== field.current) e.preventDefault(); }}>
      <div className="ds-suggest-top">
        <Glyph name="search" />
        <input
          ref={field}
          className="ds-input-control"
          type="text"
          role="combobox"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label={name}
          aria-autocomplete="list"
          aria-expanded
          aria-controls={`${id}-list`}
          aria-activedescendant={shown[at] ? `${id}-${at}` : undefined}
          placeholder={placeholder}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setAt(0); }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            const go = (i: number) => { e.preventDefault(); if (i >= 0) setAt(i); };
            if (e.key === 'ArrowDown') go(nextFree(shown, at + 1, 1));
            else if (e.key === 'ArrowUp') go(nextFree(shown, at - 1, -1));
            else if (e.key === 'PageDown') go(Math.min(shown.length - 1, at + 8));
            else if (e.key === 'PageUp') go(Math.max(0, at - 8));
            else if (e.key === 'Enter') { e.preventDefault(); if (shown[at]) onPick(shown[at].value); }
            else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); onClose(true); }
          }}
        />
      </div>
      <Options id={id} name={name} items={shown.map((o) => ({ ...o, on: o.value === chosen, ...(query ? { marked: pieces(o.label, query).map((x, i) => (x.on ? <b key={i}>{x.text}</b> : x.text)) } : {}) }))} at={at} onAt={setAt} onPick={(i) => onPick(shown[i]!.value)} />
      <div role="status">{shown.some((x) => !x.apart) || !query ? null : <p className="ds-options-note">{`No match for “${query}”`}</p>}</div>
    </Popup>
  );
}
