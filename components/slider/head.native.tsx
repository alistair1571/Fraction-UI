import { Text as NativeText, View } from 'react-native';
import { useTokens } from '../shared/provider.native';
import { Roll } from '../shared/roll.native';

/** What is being set, and how much. The handles say both, so this is only for the eye. */
export function Head({ label, values, show, still, off }: { label: string; values: number[]; show: (n: number) => string; still: boolean; off: boolean }) {
  const t = useTokens();
  const words = [t.text.strong, { color: t.color.ink }];
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row', justifyContent: 'space-between', gap: t.space.group }}>
      <NativeText style={[t.text.strong, { flexShrink: 1, color: off ? t.color.inkMuted : t.color.ink }]}>{label}</NativeText>
      <View style={{ flexDirection: 'row' }}>{values.map((n, i) => <View key={i} style={{ flexDirection: 'row' }}>{i > 0 && <NativeText style={words}> to </NativeText>}<Roll text={show(n)} value={n} still={still} style={words} /></View>)}</View>
    </View>
  );
}
export function Hint({ hint }: { hint: string | undefined }) {
  const t = useTokens();
  return hint ? <NativeText accessible={false} style={[t.text.caption, { color: t.color.inkMuted }]}>{hint}</NativeText> : null;
}
