import { Text as NativeText } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { Press } from '../shared/motion.native';
import { useGo, useHug, useTokens } from '../shared/provider.native';
import { cut, type BreadcrumbProps } from './breadcrumb.props';

/** An app has a back button, so this is one link to the level above. */
export function Breadcrumb({ items }: BreadcrumbProps) {
  const t = useTokens();
  const go = useGo();
  const hug = useHug();
  const last = items.at(-1);
  if (!last) return null;
  return (
    <Press accessibilityRole="link" accessibilityLabel={`Back to ${last.label}`} onPress={() => go(last.href)} style={[{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight, minHeight: t.target }, hug]}>
      <Glyph name="previous" color={t.color.ink} />
      <NativeText numberOfLines={1} style={[t.text.small, { flexShrink: 1, color: t.color.ink }]}>{cut(last.label)}</NativeText>
    </Press>
  );
}
