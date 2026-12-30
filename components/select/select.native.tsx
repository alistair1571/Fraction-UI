import { useContext, useState } from 'react';
import { FlatList, Pressable, Text as NativeText, View } from 'react-native';
import { FieldContext } from '../form-field/field-context';
import { Glyph } from '../icon/icon.native';
import { Input } from '../input/input.native';
import { Popup } from '../shared/popup.native';
import { useTokens } from '../shared/provider.native';
import { plain, searchAbove } from './match';
import type { SelectProps } from './select.props';

export function Select({ value, onChange, options, label, placeholder = 'Choose one', disabled }: SelectProps) {
  const t = useTokens();
  const field = useContext(FieldContext);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  if (!field && !label) console.error('Select needs a FormField around it, or a label.');

  const name = field?.label ?? label ?? '';
  const chosen = options.find((o) => o.value === value);
  const shown = query ? options.filter((o) => plain(`${o.label} ${o.detail ?? ''}`).includes(plain(query))) : options;
  const { lineHeight: _, ...body } = t.text.body;
  const width = open ? t.border.focus : t.border.control;
  return (
    <>
      <Pressable
        accessibilityRole="combobox"
        accessibilityLabel={name}
        accessibilityValue={{ text: chosen?.label ?? placeholder }}
        accessibilityHint={[field?.error, field?.hint].filter(Boolean).join('. ') || undefined}
        accessibilityState={{ disabled: !!disabled, expanded: open }}
        disabled={disabled}
        onPress={() => { setQuery(''); setOpen(true); }}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: t.space.related,
          minHeight: Math.max(t.size.controlLg, t.target),
          // The border thickens inwards, so nothing moves.
          paddingHorizontal: t.space.group - width,
          borderWidth: width,
          borderRadius: t.radius.control,
          borderColor: open ? t.color.focus : field?.error ? t.color.negative : t.color.controlLine,
          backgroundColor: disabled ? t.color.sunken : t.color.surface,
        }}
      >
        <NativeText numberOfLines={1} style={[body, { flexShrink: 1, color: chosen && !disabled ? t.color.ink : t.color.inkMuted }]}>{chosen?.label ?? placeholder}</NativeText>
        <Glyph name="expand" color={t.color.inkMuted} />
      </Pressable>
      <Popup label={name} visible={open} onClose={() => setOpen(false)}>
          {/* A field's label belongs to the control above, not to the search box. */}
          <FieldContext.Provider value={null}>
            <View style={{ gap: t.space.group, paddingHorizontal: t.space.group, paddingTop: t.space.group, paddingBottom: t.space.related }}>
              <NativeText accessibilityRole="header" style={[t.text.strong, { color: t.color.ink }]}>{name}</NativeText>
              {options.length > searchAbove && <Input type="search" label="Search" value={query} onChange={setQuery} />}
            </View>
          </FieldContext.Provider>
          <FlatList
            data={shown}
            keyExtractor={(o) => o.value}
            initialNumToRender={20}
            keyboardShouldPersistTaps="handled"
            style={{ flexGrow: 0, flexShrink: 1 }}
            ListEmptyComponent={<NativeText accessibilityLiveRegion="polite" style={[t.text.caption, { color: t.color.inkMuted, paddingHorizontal: t.space.group, paddingVertical: t.space.group }]}>{`Nothing matches “${query}”`}</NativeText>}
            renderItem={({ item: o }) => (
              <Pressable
                accessibilityRole="radio"
                accessibilityLabel={[o.label, o.detail].filter(Boolean).join(', ')}
                accessibilityState={{ checked: o.value === value, disabled: !!o.disabled }}
                disabled={o.disabled}
                onPress={() => { setOpen(false); if (o.value !== value) onChange(o.value); }}
                style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.space.group, minHeight: Math.max(t.size.row, t.target), paddingVertical: t.space.related, paddingHorizontal: t.space.group }, pressed && { backgroundColor: t.color.sunken }]}
              >
                <View style={{ flexShrink: 1, gap: t.space.pair }}>
                  <NativeText style={[t.text.strong, { color: o.disabled ? t.color.inkMuted : t.color.ink }]}>{o.label}</NativeText>
                  {o.detail ? <NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>{o.detail}</NativeText> : null}
                </View>
                {o.value === value && <Glyph name="check" color={t.color.ink} />}
              </Pressable>
            )}
          />
        </Popup>
    </>
  );
}
