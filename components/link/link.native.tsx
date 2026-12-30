import { Pressable, Text as NativeText } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { useGo, useHug, useTokens } from '../shared/provider.native';
import { toneColor } from '../shared/theme.native';
import { useInsideText } from '../text/text.native';
import type { LinkProps } from './link.props';

export function Link({ children, href, standalone, external, tone = 'default' }: LinkProps) {
  const t = useTokens();
  const go = useGo();
  const hug = useHug();
  const inside = useInsideText();
  const color = toneColor(t, tone);
  const a11y = { accessibilityRole: 'link', accessibilityHint: external ? 'Opens outside the app' : undefined } as const;
  // Inside a sentence it has to be text, so it wraps with the other words.
  if (inside && !standalone) return <NativeText {...a11y} onPress={() => go(href)} style={{ color, textDecorationLine: 'underline' }}>{children}</NativeText>;
  return (
    <Pressable {...a11y} onPress={() => go(href)} style={({ pressed }) => [{ minHeight: standalone ? t.target : undefined, flexDirection: 'row', alignItems: 'center', gap: t.space.pair, opacity: pressed ? 0.7 : 1 }, hug]}>
      <NativeText style={[t.text[standalone ? 'strong' : 'body'], { color, textDecorationLine: 'underline', flexShrink: 1 }]}>{children}</NativeText>
      {external && <Glyph name="external" size="sm" color={color} />}
    </Pressable>
  );
}
