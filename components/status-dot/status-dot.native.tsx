import { Text as NativeText, View } from 'react-native';
import { useHug, useTokens } from '../shared/provider.native';
import { Roll } from '../shared/roll.native';
import { toneColor } from '../shared/theme.native';
import { rounded, useCount, type StatusDotProps } from './status-dot.props';

/** A count that has not come yet is still a count. */
export function StatusDot(props: StatusDotProps) { return 'count' in props ? <Live {...props} /> : <Dot {...props} />; }
function Live({ label, tone, count }: StatusDotProps) {
  const shown = useCount(count);
  return shown === undefined ? null : <Dot label={label} {...(tone ? { tone } : {})} shown={shown} />;
}
function Dot({ label, tone = 'muted', shown }: StatusDotProps & { shown?: number }) {
  const t = useTokens();
  const hug = useHug();
  const side = (t.size.iconMd / 2) * t.fontScale;
  // A ring when it is off, so it differs by shape as well as colour.
  const color = tone === 'muted' ? t.color.inkMuted : toneColor(t, tone);
  return (
    <View {...(shown === undefined ? {} : { accessible: true, accessibilityLabel: `${rounded(shown)} ${label}` })} style={[{ flexDirection: 'row', alignItems: 'center', flexShrink: 0, gap: t.space.tight }, hug]}>
      <View style={{ width: side, height: side, borderRadius: side / 2, borderWidth: t.border.focus, borderColor: color, backgroundColor: tone === 'muted' ? 'transparent' : color }} />
      {shown === undefined ? null : <Roll text={rounded(shown)} value={shown} style={[t.text.micro, { color: t.color.ink }]} />}
      <NativeText style={[t.text.caption, { color: t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{label}</NativeText>
    </View>
  );
}
