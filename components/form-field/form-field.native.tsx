import { useEffect, useId } from 'react';
import { AccessibilityInfo, Platform, Text as NativeText, View } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { useTokens } from '../shared/provider.native';
import { FieldContext } from './field-context';
import type { FormFieldProps } from './form-field.props';

export function FormField({ label, children, hint, error, optional = false }: FormFieldProps) {
  const t = useTokens();
  const id = useId();
  // Android reads the live region below. iOS has none, so it is told directly.
  useEffect(() => { if (error && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(error); }, [error]);
  const caption = [t.text.caption, { color: t.color.inkMuted }];
  return (
    <View style={{ gap: t.space.tight }}>
      {/* The control reads these out itself, so they are hidden here to avoid hearing them twice. */}
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ gap: t.space.pair, marginBottom: t.space.pair }}>
        <NativeText style={[t.text.strong, { color: t.color.ink }]}>{label}{optional ? <NativeText style={caption}> (optional)</NativeText> : null}</NativeText>
        {hint ? <NativeText style={caption}>{hint}</NativeText> : null}
      </View>
      <FieldContext.Provider value={{ id, label: optional ? `${label}, optional` : label, hint, error, required: !optional }}>{children}</FieldContext.Provider>
      {error ? (
        <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight }}>
          <Glyph name="error" size="sm" color={t.color.negative} />
          <NativeText style={[t.text.caption, { color: t.color.negative, flexShrink: 1 }]}>{error}</NativeText>
        </View>
      ) : null}
    </View>
  );
}
