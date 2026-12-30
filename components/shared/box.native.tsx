import { useContext, type ReactNode, type Ref, type ComponentRef } from 'react';
import { Pressable, TextInput, type TextInputProps } from 'react-native';
import { FieldContext } from '../form-field/field-context';
import { Layout, useTokens } from './provider.native';

/** The shape every field shares. Its border thickens inwards, so nothing moves. */
export function Box({ lit, wrong, off, wrap, small, hug, onPress, children }: { lit?: boolean; wrong?: boolean; off?: boolean | undefined; /** Holds tags over several lines. */ wrap?: boolean; small?: boolean; /** As wide as what it holds. */ hug?: boolean; onPress?: () => void; children: ReactNode }) {
  const t = useTokens();
  const field = useContext(FieldContext);
  const width = lit ? t.border.focus : t.border.control;
  return (
    // Pressing anywhere in the box works. Screen readers go straight to what is inside.
    <Pressable
      accessible={false}
      disabled={off}
      onPress={onPress}
      style={[{
        flexDirection: 'row', alignItems: 'center', minHeight: small ? t.size.controlSm : Math.max(t.size.controlLg, t.target), borderWidth: width, borderRadius: t.radius.control,
        borderColor: lit ? t.color.focus : wrong || field?.error ? t.color.negative : t.color.controlLine, backgroundColor: off ? t.color.sunken : t.color.surface,
      }, hug ? { alignSelf: 'flex-start', overflow: 'hidden' } : { gap: t.space.tight, paddingHorizontal: (wrap ? t.space.tight : t.space.group) - width }, wrap && { flexWrap: 'wrap', paddingVertical: t.space.tight - width }]}
    >
      <Layout.Provider value={{ row: true, stretch: false }}>{children}</Layout.Provider>
    </Pressable>
  );
}

/** The text inside a Box. */
export function Typed({ inputRef, label, off, style, ...rest }: { inputRef?: Ref<ComponentRef<typeof TextInput>>; label: string; off?: boolean | undefined } & TextInputProps) {
  const t = useTokens();
  const field = useContext(FieldContext);
  // A set line height pushes single-line text off centre on iOS.
  const { lineHeight: _, ...body } = t.text.body;
  return (
    <TextInput
      ref={inputRef}
      autoComplete="off"
      autoCorrect={false}
      placeholderTextColor={t.color.inkMuted}
      selectionColor={t.color.focus}
      cursorColor={t.color.focus}
      editable={!off}
      accessibilityLabel={label}
      accessibilityHint={[field?.error, field?.hint].filter(Boolean).join('. ') || undefined}
      accessibilityState={{ disabled: !!off }}
      {...rest}
      style={[body, { flex: 1, minWidth: 0, color: off ? t.color.inkMuted : t.color.ink, paddingHorizontal: 0, paddingVertical: t.space.related }, style]}
    />
  );
}

