import { Pressable, Text as NativeText, View, type DimensionValue } from 'react-native';
import { CopyButton } from '../copy-button/copy-button.native';
import { useSay } from '../shared/motion.native';
import { Layout, useGo, useTokens } from '../shared/provider.native';
import { hitSlop } from '../shared/theme.native';
import { Shown } from '../shared/shown.native';
import { lengths, notSet, type DetailsListProps } from './details-list.props';

export function DetailsList({ label, items, columns = 1, loading }: DetailsListProps) {
  const t = useTokens();
  const go = useGo();
  useSay(loading ? `Loading ${label}` : '');
  const phone = t.width < t.breakpoints.medium || t.fontScale > 1.5;
  const two = columns === 2 && t.width >= t.breakpoints.wide && !phone;
  const { lineHeight = 0, fontSize = 0 } = t.text.small;
  const digits = { fontVariant: ['tabular-nums' as const] };
  const value = (x: DetailsListProps['items'][number], i: number) => {
    if (loading) return <View style={{ width: lengths[i % lengths.length] as DimensionValue, height: lineHeight * t.fontScale, justifyContent: 'center' }}><View style={{ height: fontSize * 0.7 * t.fontScale, borderRadius: t.radius.tag, backgroundColor: t.color.sunken }} /></View>;
    if (x.show !== undefined) return <View style={{ flex: phone ? undefined : 1 }}>{x.show}</View>;
    const words = <Shown text={x.value || notSet} style={[t.text.small, digits, { color: x.value ? t.color.ink : t.color.inkMuted }, ...(x.href !== undefined && x.value ? [{ textDecorationLine: 'underline' as const }] : [])]} />;
    if (x.href !== undefined && x.value) return <Pressable accessibilityRole="link" accessibilityLabel={`${x.label}, ${x.value}`} hitSlop={hitSlop(t, lineHeight)} onPress={() => go(x.href!)} style={({ pressed }) => ({ flexShrink: 1, opacity: pressed ? 0.6 : 1 })}>{words}</Pressable>;
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1, gap: t.space.pair }}>
        <View accessible accessibilityLabel={`${x.label}, ${x.value || notSet}`} style={{ flexShrink: 1 }}>{words}</View>
        {x.copy && x.value ? <View style={{ marginVertical: (lineHeight - t.size.controlSm) / 2 }}><CopyButton look="icon" size="sm" value={x.value} about={x.label} /></View> : null}
      </View>
    );
  };
  return (
    <Layout.Provider value={{ row: true, stretch: false }}>
      <View accessibilityLabel={label} style={{ flexDirection: two ? 'row' : 'column', flexWrap: two ? 'wrap' : 'nowrap', rowGap: t.space.group }}>
        {items.map((x, i) => (
          <View key={x.label} style={{ flexDirection: phone ? 'column' : 'row', width: two ? '50%' : '100%', gap: phone ? t.space.pair : t.space.block, paddingRight: two && i % 2 === 0 ? t.space.block : 0 }}>
            {/* The value is read with its name, so the name is not read twice. */}
            <NativeText {...(x.show === undefined && !loading ? { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no' as const } : {})} style={[t.text.small, { width: phone ? undefined : '34%', color: t.color.inkMuted }]}>{x.label}</NativeText>
            {value(x, i)}
          </View>
        ))}
      </View>
    </Layout.Provider>
  );
}
