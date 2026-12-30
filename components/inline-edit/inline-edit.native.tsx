import { useEffect, useRef } from 'react';
import { Pressable, Text as NativeText, TextInput, View } from 'react-native';
import { Button } from '../button/button.native';
import { Glyph } from '../icon/icon.native';
import { Enter, ease, useSay } from '../shared/motion.native';
import { Reason } from '../shared/options.native';
import { Layout, useTokens } from '../shared/provider.native';
import { Spinner } from '../shared/spinner.native';
import type { InlineEditProps } from './inline-edit.props';
import { Pick } from './pick.native';
import { useInlineEdit } from './use-inline-edit';

/** With takes, one press on an answer saves it. Otherwise the text becomes a field. */
export function InlineEdit(props: InlineEditProps) {
  return props.takes && props.takes !== 'text' ? <Pick {...props} /> : <Words {...props} />;
}

function Words(props: InlineEditProps) {
  const { label, kind = 'body', placeholder, lines, disabled } = props;
  const t = useTokens();
  const it = useInlineEdit(props);
  const now = useRef(it);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { now.current = it; });
  useEffect(() => () => clearTimeout(timer.current), []);
  useSay(it.saving ? `Saving ${label}` : it.error || it.said);
  const style = [t.text[kind], { color: it.shown && !it.saving ? t.color.ink : t.color.inkMuted }];
  // The same edge is always there, unseen, so the text stays where it is when the field appears.
  const box = { borderWidth: t.border.focus, borderRadius: t.radius.control, paddingVertical: t.space.tight - t.border.focus, paddingHorizontal: t.space.related - t.border.focus, marginHorizontal: -t.space.related } as const;
  if (it.editing) {
    return (
      <View>
        <View style={{ ...box, borderColor: it.error ? t.color.negative : t.color.focus, backgroundColor: t.color.surface }}>
          <TextInput
            autoFocus
            selectTextOnFocus
            multiline
            submitBehavior={lines ? 'newline' : 'blurAndSubmit'}
            returnKeyType={lines ? 'default' : 'done'}
            value={it.draft}
            onChangeText={it.type}
            placeholder={placeholder}
            placeholderTextColor={t.color.inkMuted}
            selectionColor={t.color.focus}
            cursorColor={t.color.focus}
            accessibilityLabel={label}
            onSubmitEditing={() => { if (!lines) void it.save(); }}
            // Cancel and Save get their press in first. Pressing anywhere else saves.
            onBlur={() => { timer.current = setTimeout(() => now.current.leave(), t.motion.effectSlow.ms); }}
            style={[t.text[kind], { color: t.color.ink, padding: 0, ...(lines ? { minHeight: (t.text[kind].lineHeight ?? 0) * lines * t.fontScale, textAlignVertical: 'top' } : {}) }]}
          />
        </View>
        <Enter>
          <View style={{ gap: t.space.related, paddingTop: t.space.tight }}>
            {it.error ? <Reason>{it.error}</Reason> : null}
            <Layout.Provider value={{ row: true, stretch: false }}>
              <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: t.space.related }}>
                <Button size="sm" variant="secondary" label="Cancel" onPress={() => { clearTimeout(timer.current); ease(t); it.cancel(); }} />
                <Button size="sm" label="Save" about={label} onPress={() => { clearTimeout(timer.current); ease(t); void it.save(); }} />
              </View>
            </Layout.Provider>
          </View>
        </Enter>
      </View>
    );
  }
  const words = <NativeText {...(kind === 'body' ? {} : { accessibilityRole: 'header' as const })} style={[style, { flexShrink: 1 }]}>{it.shown || placeholder || ''}</NativeText>;
  if (disabled) return <View style={{ ...box, borderColor: 'transparent' }}>{words}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Edit ${label.charAt(0).toLowerCase()}${label.slice(1)}, ${it.shown || placeholder || 'empty'}`}
      accessibilityState={{ busy: it.saving }}
      hitSlop={{ top: t.space.tight, bottom: t.space.tight }}
      onPress={() => { ease(t); it.edit(); }}
      style={({ pressed }) => ({ ...box, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: t.space.related, borderColor: 'transparent', backgroundColor: pressed ? t.color.sunken : 'transparent' })}
    >
      {words}
      {it.saving ? <Spinner color={t.color.inkMuted} /> : <Glyph name="edit" size="sm" color={t.color.inkMuted} />}
    </Pressable>
  );
}
