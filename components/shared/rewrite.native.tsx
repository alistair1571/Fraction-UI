import { useState } from 'react';
import { Animated, Text as NativeText, View } from 'react-native';
import { keep } from './kept';
import { ease, useFollow } from './motion.native';
import { useTokens } from './provider.native';

/** Words that are in both sentences stay, or move to where they are now. The rest fade out, and the new ones in. */
export function Rewrite({ text, quiet = false }: { text: string; quiet?: boolean }) {
  const t = useTokens();
  const [now, setNow] = useState(() => ({ text, list: keep([], text) }));
  if (now.text !== text) { ease(t); setNow({ text, list: keep(now.list, text) }); }
  const seen = useFollow(quiet ? 0.6 : 1, 'effect');
  return (
    <Animated.View accessible accessibilityLabel={text} accessibilityLiveRegion="polite" accessibilityState={{ busy: quiet }} style={{ flexDirection: 'row', flexWrap: 'wrap', opacity: seen }}>
      {now.list.map((w) => (w.text === '\n' ? <View key={w.id} style={{ width: '100%' }} /> : <NativeText key={w.id} style={[t.text.body, { color: t.color.ink }]}>{`${w.text} `}</NativeText>))}
    </Animated.View>
  );
}
