import { useEffect, useRef, type ComponentRef } from 'react';
import { Animated, View, type ScrollView } from 'react-native';
import { Button } from '../button/button.native';
import { useTap, useTokens } from '../shared/provider.native';
import { paled } from './turns';
import { useReels } from './use-reels';

const steps = [-3, -2, -1, 0, 1, 2, 3];
function Reel({ label, items, at, wide, onTurn, onRest }: { label: string; items: string[]; at: number; wide: number; onTurn: (i: number) => void; onRest: () => void }) {
  const t = useTokens();
  const tap = useTap();
  const tall = t.size.controlMd;
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const y = useRef(new Animated.Value(at * tall)).current;
  const seen = useRef(at);
  const goal = useRef<number>(undefined);
  const go = (i: number, animated = !t.reducedMotion) => { goal.current = i; ref.current?.scrollTo({ y: i * tall, animated }); };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- only when another line is asked for
  useEffect(() => { if (at !== seen.current) { seen.current = at; go(at); } }, [at]);
  const turn = (i: number) => { const to = Math.min(items.length - 1, Math.max(0, i)); if (to === seen.current) return; seen.current = to; onTurn(to); };
  const stop = () => { goal.current = undefined; onRest(); };
  return (
    <View
      accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ text: items[at] ?? '' }} accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => { const to = Math.min(items.length - 1, Math.max(0, seen.current + (e.nativeEvent.actionName === 'increment' ? 1 : -1))); turn(to); go(to); onRest(); }}
      style={{ flex: wide, height: tall * 5 }}
    >
      <Animated.ScrollView
        ref={ref} showsVerticalScrollIndicator={false} snapToInterval={tall} decelerationRate="fast" nestedScrollEnabled contentOffset={{ x: 0, y: at * tall }} scrollEventThrottle={16} contentContainerStyle={{ paddingVertical: tall * 2 }}
        onLayout={() => go(seen.current, false)} onScrollBeginDrag={() => { goal.current = undefined; }} onMomentumScrollEnd={stop} onScrollEndDrag={(e) => { if (!e.nativeEvent.velocity?.y) stop(); }}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y } } }], { useNativeDriver: true, listener: (e: { nativeEvent: { contentOffset: { y: number } } }) => {
          const line = Math.round(e.nativeEvent.contentOffset.y / tall);
          if (goal.current === line) goal.current = undefined;
          // Each line that passes the band is felt.
          else if (goal.current === undefined && line !== seen.current) { tap(); turn(line); }
        } })}
      >
        {items.map((x, i) => (
          <Animated.Text
            key={x} numberOfLines={1} onPress={() => { turn(i); go(i); }}
            style={[t.text.body, { height: tall, lineHeight: tall, textAlign: 'center', color: t.color.ink, fontVariant: ['tabular-nums'], opacity: y.interpolate({ inputRange: steps.map((n) => (i + n) * tall), outputRange: steps.map((n) => paled(n).opacity), extrapolate: 'clamp' }), transform: [{ scale: y.interpolate({ inputRange: steps.map((n) => (i + n) * tall), outputRange: steps.map((n) => paled(n).scale), extrapolate: 'clamp' }) }] }]}
          >{x}</Animated.Text>
        ))}
      </Animated.ScrollView>
    </View>
  );
}

/** Day, month and year, each turned by itself. */
export function Reels({ onDone, ...date }: Parameters<typeof useReels>[0] & { onDone: () => void }) {
  const t = useTokens();
  const it = useReels(date);
  return (
    <View style={{ gap: t.space.group, padding: t.space.inset }}>
      <View style={{ flexDirection: 'row', gap: t.space.pair * 2 }}>
        <View pointerEvents="none" style={{ position: 'absolute', top: t.size.controlMd * 2, left: 0, right: 0, height: t.size.controlMd, borderRadius: t.radius.button, backgroundColor: t.color.sunken }} />
        {it.reels.map((r) => <Reel key={r.id} label={r.label} items={r.items} at={r.at} wide={r.id === 'month' ? 1.7 : 1} onTurn={(n) => it.turn(r.id, n)} onRest={it.rest} />)}
      </View>
      <Button label="Done" size="lg" fullWidth onPress={() => { it.take(); onDone(); }} />
    </View>
  );
}
