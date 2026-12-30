import { ScrollView, Text as NativeText, View } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { Enter, Press, ease, useMoved } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { hitSlop } from '../shared/theme.native';
import type { ChipGroupProps } from './chip-group.props';

export function ChipGroup({ label, value, onChange, options, scroll }: ChipGroupProps) {
  const t = useTokens();
  const height = t.size.controlSm;
  const moved = useMoved(value.join('\n'));
  // Wrapped lines sit close together, so the space between them is shared and the touch areas do not overlap.
  const reach = hitSlop(t, height);
  const chips = options.map((o) => {
    const on = value.includes(o.value);
    const color = on ? t.color.onAction : t.color.ink;
    return (
      <Press
        key={o.value}
        accessibilityRole="button"
        accessibilityLabel={o.count === undefined ? o.label : `${o.label}, ${o.count}`}
        accessibilityState={{ selected: on }}
        hitSlop={{ top: reach, bottom: reach }}
        // Always in the order of the options, whatever order they were pressed in.
        onPress={() => { ease(t); onChange(options.filter((x) => (x.value === o.value ? !on : value.includes(x.value))).map((x) => x.value)); }}
        style={() => [
          { flexDirection: 'row', alignItems: 'center', gap: t.space.tight, minHeight: height, paddingHorizontal: t.space.group, borderWidth: t.border.control, borderRadius: t.radius.button, borderColor: on ? t.color.action : t.color.controlLine, backgroundColor: on ? t.color.action : t.color.surface },
        ]}
      >
        {on && <Enter as="pop" still={!moved}><Glyph name="check" size="sm" color={color} /></Enter>}
        <NativeText style={[t.text.button, { color }]}>{o.label}</NativeText>
        {o.count === undefined ? null : <NativeText style={[t.text.button, { color: on ? color : t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{o.count}</NativeText>}
      </Press>
    );
  });
  if (scroll) return <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel={label} contentContainerStyle={{ gap: t.space.related, paddingVertical: reach }} style={{ flexGrow: 0, marginVertical: -reach }}>{chips}</ScrollView>;
  return <View accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: t.space.related, rowGap: 2 * reach }}>{chips}</View>;
}
