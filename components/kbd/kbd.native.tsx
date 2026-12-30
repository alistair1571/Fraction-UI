import { Platform, Text as NativeText, View } from 'react-native';
import { useHug, useTokens } from '../shared/provider.native';
import { useInsideText } from '../text/text.native';
import { read, type KbdProps } from './kbd.props';

export function Kbd({ keys }: KbdProps) {
  const t = useTokens();
  const hug = useHug();
  const { turns, words } = read(keys, Platform.OS === 'ios' || Platform.OS === 'macos');
  // A box cannot sit in a sentence on native, so there the keys are plain words.
  if (useInsideText()) return <NativeText accessibilityLabel={words} style={{ color: t.color.inkMuted }}>{turns.map((x) => x.join(' ')).join(' then ')}</NativeText>;
  return (
    <View accessible accessibilityLabel={words} style={[{ flexDirection: 'row', flexShrink: 0, gap: t.space.related }, hug]}>
      {turns.map((turn, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: t.space.pair }}>
          {turn.map((face, j) => (
            <View key={j} style={{ minWidth: t.size.iconLg * t.fontScale, alignItems: 'center', paddingVertical: t.space.pair, paddingHorizontal: t.space.tight, borderWidth: t.border.card, borderColor: t.color.line, borderRadius: t.radius.tag, backgroundColor: t.color.surface }}>
              <NativeText style={[t.text.micro, { color: t.color.inkMuted }]}>{face}</NativeText>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
