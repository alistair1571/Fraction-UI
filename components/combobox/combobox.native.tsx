import { useContext, useRef, useState } from 'react';
import { Pressable, Text as NativeText } from 'react-native';
import { Button } from '../button/button.native';
import { FieldContext } from '../form-field/field-context';
import { IconButton } from '../icon-button/icon-button.native';
import { Glyph } from '../icon/icon.native';
import { Box } from '../shared/box.native';
import { ease, useSay } from '../shared/motion.native';
import { FindPanel, Words } from '../shared/options.native';
import { useTokens } from '../shared/provider.native';
import { Tags } from '../shared/tags.native';
import type { AnyCombobox, ComboboxProps } from './combobox.props';
import { find, most, pieces } from './find';
import { useSearch } from './use-search';

export function Combobox(props: ComboboxProps) {
  const { value, onChange, options, several, onSearch, label, placeholder, disabled } = props as AnyCombobox;
  const t = useTokens();
  const field = useContext(FieldContext);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { state, search, stop } = useSearch(onSearch);
  // Results from a server come and go. What was chosen keeps its name.
  const known = useRef(new Map<string, string>()).current;
  for (const o of options) known.set(o.value, o.label);
  if (!field && !label) console.error('Combobox needs a FormField around it, or a label.');

  const name = field?.label ?? label ?? '';
  const chosen = Array.isArray(value) ? value : value === null ? [] : [value];
  const all = onSearch || !query ? options : find(options, query);
  const items = state === 'failed' ? [] : all.slice(0, most).map((o) => ({ ...o, on: chosen.includes(o.value), ...(query.trim() ? { marked: pieces(o.label, query) } : {}) }));
  const nothing = !items.length && state === undefined;
  useSay(!open || !query || state === 'looking' ? '' : state === 'failed' ? 'That search did not work' : all.length ? `${all.length} ${all.length === 1 ? 'match' : 'matches'}` : `No match for ${query}`, t.motion.move.ms);
  const shut = () => { setOpen(false); stop(); };
  const pick = (v: string) => {
    if (!several) { shut(); if (v !== value) onChange(v); return; }
    ease(t);
    onChange(chosen.includes(v) ? chosen.filter((x) => x !== v) : [...chosen, v]);
    setQuery('');
    stop();
  };
  const text = several || chosen[0] === undefined ? undefined : known.get(chosen[0]) ?? chosen[0];
  const { lineHeight: _, ...body } = t.text.body;
  const show = () => { setQuery(''); setOpen(true); };
  return (
    <>
      <Box lit={open} off={disabled} wrap={!!several && chosen.length > 0} onPress={show}>
        {several ? <Tags tags={chosen.map((v) => ({ value: v, label: known.get(v) ?? v }))} disabled={disabled} onRemove={(v) => onChange(chosen.filter((x) => x !== v))} /> : null}
        <Pressable
          accessibilityRole="combobox"
          accessibilityLabel={name}
          accessibilityValue={{ text: several ? `${chosen.length} chosen` : text ?? placeholder ?? 'Empty' }}
          accessibilityHint={[field?.error, field?.hint].filter(Boolean).join('. ') || undefined}
          accessibilityState={{ disabled: !!disabled, expanded: open }}
          disabled={disabled}
          onPress={show}
          style={{ flexGrow: 1, flexShrink: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.space.related, minHeight: t.size.controlSm, minWidth: t.target }}
        >
          <NativeText numberOfLines={1} style={[body, { flexShrink: 1, color: text && !disabled ? t.color.ink : t.color.inkMuted }]}>{text ?? (chosen.length ? '' : placeholder ?? '')}</NativeText>
          {!text || disabled ? <Glyph name="expand" color={t.color.inkMuted} /> : null}
        </Pressable>
        {text && !disabled ? <IconButton icon="close" label={`Clear ${name}`} size="sm" onPress={() => onChange(null)} /> : null}
      </Box>
      <FindPanel
        name={name}
        visible={open}
        query={query}
        placeholder={placeholder}
        busy={state === 'looking'}
        {...(several ? { several } : {})}
        items={items}
        onType={(x) => { setQuery(x); if (onSearch) search(x); }}
        onPick={pick}
        onClose={shut}
        note={state === 'failed' ? <><Words>That search did not work</Words><Button size="sm" variant="secondary" label="Try again" onPress={() => search(query, true)} /></>
          : nothing ? (query ? `No match for “${query}”` : onSearch ? 'Type to search' : 'There is nothing to choose from')
          : state === 'looking' && !items.length ? 'Looking'
          : all.length > most ? 'Type more to see the rest' : undefined}
      />
    </>
  );
}
