import { cloneElement, type ReactElement } from 'react';
import { Text as NativeText, View } from 'react-native';
import { Enter, useMoved } from '../shared/motion.native';
import { useHug, useTokens } from '../shared/provider.native';
import { face, named, type CountBadgeProps } from './count-badge.props';

export function CountBadge({ count, label, children, dot }: CountBadgeProps) {
  const t = useTokens();
  const hug = useHug();
  const moved = useMoved(count);
  if (count <= 0) return children ?? null;
  const line = (t.text.micro.lineHeight ?? t.size.iconSm) * t.fontScale;
  const mark = <Enter key={dot ? 'dot' : face(count)} as="pop" still={!moved}>{dot
    ? <View style={{ width: t.size.iconMd / 2, height: t.size.iconMd / 2, borderRadius: t.size.iconMd / 4, backgroundColor: t.color.action }} />
    : (
      <View style={{ minWidth: children ? line : line + 2 * t.space.pair, alignItems: 'center', paddingVertical: children ? 0 : t.space.pair, paddingHorizontal: children ? 2 * t.space.pair : t.space.tight, borderRadius: line, backgroundColor: t.color.action }}>
        <NativeText style={[t.text.micro, { color: t.color.onAction, fontVariant: ['tabular-nums'] }]}>{face(count)}</NativeText>
      </View>
    )}</Enter>;
  if (!children) return <View accessible accessibilityLabel={named(undefined, count, label)} style={[{ flexShrink: 0 }, hug]}>{mark}</View>;
  const control = children as ReactElement<{ label?: string }>;
  return (
    <View style={[{ flexShrink: 0 }, hug]}>
      {cloneElement(control, { label: named(control.props.label, count, label) })}
      {/* Over the corner of the icon, with a ring so it stands clear of it. */}
      <View pointerEvents="none" style={{ position: 'absolute', bottom: '58%', left: '58%', borderRadius: line, boxShadow: `0 0 0 ${t.border.focus}px ${t.color.surface}` }}>{mark}</View>
    </View>
  );
}
