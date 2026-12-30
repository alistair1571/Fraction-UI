import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Platform, Pressable, Text as NativeText, View } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { Enter, useFollow, useMoved } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import type { CheckboxProps } from './checkbox.props';

export function Checkbox({ label, value, onChange, detail, mixed = false, error, disabled }: CheckboxProps) {
  const t = useTokens();
  // Android reads the live region below. iOS has none, so it is told directly.
  useEffect(() => { if (error && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(error); }, [error]);
  const on = value || mixed;
  const moved = useMoved(`${value}${mixed}`);
  const [pressed, setPressed] = useState(false);
  const down = useFollow(pressed ? 0.88 : 1, 'touch');
  const box = (t.size.iconMd * 9) / 8 * t.fontScale;
  const line = (t.text.body.lineHeight ?? box) * t.fontScale;
  const mark = disabled ? t.color.inkMuted : t.color.onAction;
  return (
    <View>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={label}
        accessibilityHint={[error, detail].filter(Boolean).join('. ') || undefined}
        accessibilityState={{ checked: mixed ? 'mixed' : value, disabled: !!disabled }}
        disabled={disabled}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        onPress={() => onChange(mixed || !value)}
        style={{ flexDirection: 'row', alignItems: 'flex-start', gap: t.space.related, minHeight: t.target, paddingVertical: Math.max(0, (t.target - line) / 2) }}
      >
        <View style={{ height: line, justifyContent: 'center' }}>
          <Animated.View style={{ transform: [{ scale: down }], width: box, height: box, alignItems: 'center', justifyContent: 'center', borderWidth: t.border.control, borderRadius: t.radius.tag, borderColor: disabled ? t.color.controlLine : error ? t.color.negative : on ? t.color.action : t.color.controlLine, backgroundColor: disabled ? t.color.sunken : on ? t.color.action : t.color.surface }}>
            {on ? <Enter key={mixed ? 'mixed' : 'on'} as="pop" still={!moved}>{mixed ? <View style={{ width: box / 2, height: t.border.focus, borderRadius: t.radius.tag, backgroundColor: mark }} /> : <Glyph name="check" size="sm" color={mark} />}</Enter> : null}
          </Animated.View>
        </View>
        <View style={{ flexShrink: 1, gap: t.space.pair }}>
          <NativeText style={[t.text.body, { color: disabled ? t.color.inkMuted : t.color.ink }]}>{label}</NativeText>
          {detail ? <NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>{detail}</NativeText> : null}
        </View>
      </Pressable>
      {error ? (
        <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight, paddingLeft: box + t.space.related }}>
          <Glyph name="error" size="sm" color={t.color.negative} />
          <NativeText style={[t.text.caption, { color: t.color.negative, flexShrink: 1 }]}>{error}</NativeText>
        </View>
      ) : null}
    </View>
  );
}
