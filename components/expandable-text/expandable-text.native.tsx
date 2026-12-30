import { useState } from 'react';
import { Pressable, Text as NativeText, View } from 'react-native';
import { ease } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { hitSlop } from '../shared/theme.native';
import { tidy, worthHiding, type ExpandableTextProps } from './expandable-text.props';

export function ExpandableText({ children, about, lines = 3, kind = 'body' }: ExpandableTextProps) {
  const t = useTokens();
  const text = tidy(children);
  const [open, setOpen] = useState(false);
  const [width, setWidth] = useState(0);
  const [measured, setMeasured] = useState<{ key: string; lines: number }>();
  const key = `${width} ${t.fontScale} ${kind} ${text}`;
  const line = (t.text[kind].lineHeight ?? 1) * t.fontScale;
  const long = !!measured && measured.lines >= lines + worthHiding;
  const cut = !measured || (long && !open);
  const style = [t.text[kind], { color: t.color.ink }];
  const word = open ? 'Show less' : 'Read more';
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ flexShrink: 1, alignItems: 'flex-start', gap: t.space.pair }}>
      {/* A screen reader gets all of it, cut or not. */}
      <NativeText style={style} numberOfLines={cut ? lines : undefined} accessibilityLabel={text}>{text}</NativeText>
      {/* A whole copy nobody sees, because native only counts the lines that it draws. */}
      {width > 0 && measured?.key !== key ? (
        <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" onLayout={(e) => setMeasured({ key, lines: Math.round(e.nativeEvent.layout.height / line) })} style={{ position: 'absolute', top: 0, left: 0, right: 0, opacity: 0 }}>
          <NativeText style={style}>{text}</NativeText>
        </View>
      ) : null}
      {long ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`${word}, ${about}`} accessibilityState={{ expanded: open }} hitSlop={hitSlop(t, line)} onPress={() => { ease(t); setOpen(!open); }}>
          {({ pressed }) => <NativeText style={[t.text.strong, { color: t.color.ink, opacity: pressed ? 0.6 : 1 }]}>{word}</NativeText>}
        </Pressable>
      ) : null}
    </View>
  );
}
