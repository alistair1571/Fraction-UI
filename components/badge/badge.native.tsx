import { Text as NativeText, View } from 'react-native';
import { useHug, useTokens } from '../shared/provider.native';
import { toneColor } from '../shared/theme.native';
import type { BadgeProps } from './badge.props';

export function Badge({ label, tone = 'muted' }: BadgeProps) {
  const t = useTokens();
  return (
    <View style={[{ flexShrink: 0, paddingVertical: t.space.pair, paddingHorizontal: t.space.tight, borderRadius: t.radius.tag, backgroundColor: tone === 'positive' ? t.color.positiveSoft : tone === 'negative' ? t.color.negativeSoft : t.color.soft }, useHug()]}>
      <NativeText numberOfLines={1} style={[t.text.micro, { color: toneColor(t, tone === 'muted' ? 'default' : tone), fontVariant: ['tabular-nums'] }]}>{label}</NativeText>
    </View>
  );
}
