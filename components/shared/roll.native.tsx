import { useRef } from 'react';
import { Animated, Text as NativeText, View, type TextStyle } from 'react-native';
import { useFollow } from './motion.native';
import { useTokens } from './provider.native';

function One({ from, style, children }: { from: number; style: TextStyle[]; children: string }) {
  const at = useFollow(1, 'moveFast', { from: from ? 0 : 1 });
  return <Animated.Text style={[style, { opacity: at, transform: [{ translateY: at.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }] }]}>{children}</Animated.Text>;
}
/** A figure whose changed digits roll into place: up when it rises, down when it falls. Whatever holds it must say the value. still only shows it, for when it changes too fast to read. */
export function Roll({ text, value, style, still }: { text: string; value: number; style: TextStyle[]; still?: boolean }) {
  const t = useTokens();
  const was = useRef({ value, way: 0 });
  if (value !== was.current.value) was.current = { value, way: value > was.current.value ? 1 : -1 };
  const words = [...style, { fontVariant: ['tabular-nums'] } as TextStyle];
  if (still) return <NativeText style={words}>{text}</NativeText>;
  const letters = [...text];
  return <View style={{ flexDirection: 'row', overflow: 'hidden' }}>{letters.map((c, i) => <One key={`${letters.length - i}${c}`} from={was.current.way * t.space.group} style={words}>{c}</One>)}</View>;
}
