'use client';
import { useContext, useRef, useState } from 'react';
import { Button } from '../button/button.web';
import { FieldContext } from '../form-field/field-context';
import { Say, Suggest } from '../shared/suggest.web';
import { Tags } from '../shared/tags.web';
import type { AnyCombobox, ComboboxProps } from './combobox.props';
import { find, most, pieces } from './find';
import { useSearch } from './use-search';

export function Combobox(props: ComboboxProps) {
  const { value, onChange, options, several, onSearch, label, placeholder, disabled } = props as AnyCombobox;
  const field = useContext(FieldContext);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState<string | null>(null);
  const [lit, setLit] = useState(false);
  const { state, search, stop } = useSearch(onSearch);
  // Results from a server come and go. What was chosen keeps its name.
  const known = useRef(new Map<string, string>()).current;
  for (const o of options) known.set(o.value, o.label);
  if (!field && !label) console.error('Combobox needs a FormField around it, or a label.');

  const chosen = Array.isArray(value) ? value : value === null ? [] : [value];
  const all = onSearch || !query ? options : find(options, query);
  const shown = all.slice(0, most);
  const items = shown.map((o) => ({
    ...o, on: chosen.includes(o.value),
    ...(query?.trim() ? { marked: pieces(o.label, query).map((x, i) => (x.on ? <b key={i}>{x.text}</b> : x.text)) } : {}),
  }));
  const type = (text: string) => { setLit(false); setQuery(text); if (onSearch) search(text); };
  const pick = (v: string) => {
    setLit(false);
    setQuery(null);
    stop();
    if (!several) { if (v !== value) onChange(v); return undefined; }
    onChange(chosen.includes(v) ? chosen.filter((x) => x !== v) : [...chosen, v]);
    return 'stay' as const;
  };
  const leave = () => {
    // Cleared on purpose is an answer. Half typed is not.
    if (query === '' && !several && value !== null) onChange(null);
    setQuery(null);
    setLit(false);
    stop();
  };
  const nothing = !items.length && state !== 'looking' && state !== 'failed';
  return (
    <>
      <Suggest
        field={field}
        label={label}
        text={several ? '' : chosen[0] === undefined ? '' : known.get(chosen[0]) ?? chosen[0]}
        query={query}
        onType={type}
        items={state === 'failed' ? [] : items}
        onPick={(item) => pick(item.value)}
        open={open}
        onOpen={setOpen}
        onLeave={leave}
        onKey={(e) => {
          if (e.key !== 'Backspace' || !several || query || !chosen.length) return;
          e.preventDefault();
          if (lit) { setLit(false); onChange(chosen.slice(0, -1)); } else setLit(true);
        }}
        busy={state === 'looking'}
        several={!!several}
        lines={3}
        placeholder={several && chosen.length ? undefined : placeholder}
        disabled={disabled}
        before={several ? <Tags name="Chosen" tags={chosen.map((v) => ({ value: v, label: known.get(v) ?? v }))} lit={lit} disabled={disabled} onRemove={(v) => onChange(chosen.filter((x) => x !== v))} /> : undefined}
        note={state === 'failed' ? <><span>That search did not work</span><Button size="sm" variant="secondary" label="Try again" onPress={() => search(query ?? '', true)} /></>
          : nothing ? (query ? `No match for “${query}”` : onSearch ? 'Type to search' : 'There is nothing to choose from')
          : state === 'looking' && !items.length ? 'Looking'
          : all.length > most ? 'Type more to see the rest' : undefined}
      />
      <Say words={!open ? '' : lit ? `${known.get(chosen.at(-1)!) ?? ''}. Press Backspace again to remove` : state === 'failed' ? 'That search did not work' : query && state !== 'looking' ? (all.length ? `${all.length} ${all.length === 1 ? 'match' : 'matches'}` : `No match for ${query}`) : ''} />
    </>
  );
}
