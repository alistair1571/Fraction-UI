import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { useTokens } from '../shared/provider.native';
import { burst } from './button.props';

/** A few small marks leave the edge of a button, slow down, and are gone. */
export function Burst() {
  const t = useTokens();
  const [size, setSize] = useState<{ w: number; h: number }>();
  const at = useRef(new Animated.Value(0)).current;
  const marks = useRef<ReturnType<typeof burst>>(undefined);
  if (size) marks.current ??= burst(size.w, size.h, Math.random);
  useEffect(() => { if (size) Animated.timing(at, { toValue: 1, duration: 720, easing: Easing.bezier(0.1, 0.8, 0.3, 1), useNativeDriver: true }).start(); }, [size, at]);
  if (t.reducedMotion) return null;
  return (
    <View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants" onLayout={(e) => { const { width: w, height: h } = e.nativeEvent.layout; setSize((was) => was ?? { w, h }); }} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' }}>
      {marks.current?.map(({ kind, turn, from, by }, i) => {
        const dot = kind === 2, thick = dot ? 2.5 * t.border.focus : t.border.focus, move = (a: number, b: number) => at.interpolate({ inputRange: [0, 1], outputRange: [a, a + b] });
        return <Animated.View key={i} style={{ position: 'absolute', width: dot ? thick : t.space.group, height: thick, borderRadius: thick / 2, backgroundColor: [t.color.ink, t.color.data1, t.color.data2][kind], opacity: at.interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 1, 0] }), transform: [{ translateX: move(from.x, by.x) }, { translateY: move(from.y, by.y) }, { rotate: `${turn}rad` }, { scaleX: at.interpolate({ inputRange: [0, 0.7, 1], outputRange: [0.3, 1, 0.1] }) }] }} />;
      })}
    </View>
  );
}
