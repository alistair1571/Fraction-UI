import { useEffect, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Platform, StyleSheet, Text as NativeText, View } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { Enter, Press, useFollow, useMoved } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import type { RadioGroupProps } from './radio-group.props';

/** The edge of the chosen card. It comes in and goes out, rather than jumping. */
function Ring({ on, children }: { on: boolean; children?: ReactNode }) {
  const t = useTokens();
  const at = useFollow(on ? 1 : 0, 'effect');
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { margin: -t.border.control, borderWidth: t.border.focus, borderRadius: t.radius.card, borderColor: t.color.action, opacity: at }]}>{children}</Animated.View>;
}

export function RadioGroup({ label, value, onChange, options, hint, error, look = 'plain', hideLabel }: RadioGroupProps) {
  const t = useTokens();
  // Android reads the live region below. iOS has none, so it is told directly.
  useEffect(() => { if (error && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(error); }, [error]);
  const rows = look === 'rows';
  const cards = look === 'cards';
  const moved = useMoved(value);
  // With very large text the aside goes under the label.
  const under = t.fontScale > 1.5;
  const dot = (t.size.iconMd * 9) / 8 * t.fontScale;
  const name = rows || cards ? t.text.strong : t.text.body;
  const line = (name.lineHeight ?? dot) * t.fontScale;
  const edge = rows ? { paddingHorizontal: t.space.inset } : null;
  const caption = [t.text.caption, { color: t.color.inkMuted }];
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label}>
      {!hideLabel || hint ? (
        <View style={[{ gap: t.space.tight, paddingBottom: t.space.pair }, edge]}>
          {!hideLabel && <NativeText style={[t.text.strong, { color: t.color.ink }]}>{label}</NativeText>}
          {hint ? <NativeText style={caption}>{hint}</NativeText> : null}
        </View>
      ) : null}
      {options.map((o, i) => {
        const on = o.value === value;
        const ink = o.disabled ? t.color.inkMuted : t.color.ink;
        return (
          <Press
            by={cards ? (1 + t.motion.pressScale) / 2 : 1}
            key={o.value}
            accessibilityRole="radio"
            accessibilityLabel={[o.label, o.aside, o.detail].filter(Boolean).join(', ')}
            accessibilityState={{ checked: on, disabled: !!o.disabled }}
            disabled={o.disabled}
            onPress={() => onChange(o.value)}
            style={({ pressed }) => [
              { flexDirection: 'row', alignItems: 'flex-start', gap: rows ? t.space.group : t.space.related, minHeight: rows ? Math.max(t.size.row, t.target) : t.target, paddingVertical: rows ? t.space.group : Math.max(0, (t.target - line) / 2) },
              edge,
              cards && { gap: t.space.group, padding: t.space.group + t.space.pair, marginTop: i > 0 ? t.space.related : t.space.tight, borderWidth: t.border.control, borderRadius: t.radius.card, borderColor: error ? t.color.negative : t.color.controlLine, backgroundColor: o.disabled ? t.color.sunken : t.color.surface },
              rows && i > 0 && { borderTopWidth: t.border.divider, borderTopColor: t.color.line },
              rows && pressed && { backgroundColor: t.color.sunken },
            ]}
          >
            <View style={{ height: line, justifyContent: 'center' }}>
              <View style={{ width: dot, height: dot, alignItems: 'center', justifyContent: 'center', borderWidth: t.border.control, borderRadius: dot, borderColor: o.disabled ? t.color.controlLine : on ? t.color.action : error ? t.color.negative : t.color.controlLine, backgroundColor: o.disabled ? t.color.sunken : t.color.surface }}>
                {on && <Enter as="pop" still={!moved}><View style={{ width: (dot * 5) / 9, height: (dot * 5) / 9, borderRadius: dot, backgroundColor: o.disabled ? t.color.inkMuted : t.color.action }} /></Enter>}
              </View>
            </View>
            <View style={{ flex: 1, flexDirection: under ? 'column' : 'row', justifyContent: 'space-between', columnGap: t.space.group, rowGap: t.space.pair }}>
              <View style={{ flexShrink: 1, gap: t.space.pair }}>
                <NativeText style={[name, { color: ink }]}>{o.label}</NativeText>
                {o.detail ? <NativeText style={caption}>{o.detail}</NativeText> : null}
              </View>
              {o.aside ? <NativeText style={[t.text.strong, { color: ink, lineHeight: name.lineHeight, fontVariant: ['tabular-nums'] }]}>{o.aside}</NativeText> : null}
            </View>
            {cards ? <Ring on={on} /> : null}
          </Press>
        );
      })}
      {error ? (
        <View accessibilityLiveRegion="polite" style={[{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight, paddingBottom: rows ? t.space.group : 0 }, edge]}>
          <Glyph name="error" size="sm" color={t.color.negative} />
          <NativeText style={[t.text.caption, { color: t.color.negative, flexShrink: 1 }]}>{error}</NativeText>
        </View>
      ) : null}
    </View>
  );
}
