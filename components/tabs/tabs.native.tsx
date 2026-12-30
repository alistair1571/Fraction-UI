import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Animated, Pressable, ScrollView, Text as NativeText, View } from 'react-native';
import { animate, Beside } from '../shared/motion.native';
import { Layout, useTokens } from '../shared/provider.native';
import type { TabsProps } from './tabs.props';

export function Tabs({ label, value, onChange, items }: TabsProps) {
  const t = useTokens();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const wide = useRef(0);
  const [parts, setParts] = useState<Record<string, { x: number; width: number }>>({});
  const line = useRef({ x: new Animated.Value(0), width: new Animated.Value(0), placed: false }).current;
  const chosen = items.find((x) => x.value === value) ?? items[0];
  const on = chosen && parts[chosen.value];
  // The next panel comes from the side its tab is on.
  const place = items.findIndex((x) => x === chosen);
  const [was, setWas] = useState<{ value: string; place: number; way: -1 | 0 | 1 }>({ value, place, way: 0 });
  if (was.value !== value) setWas({ value, place, way: place > was.place ? 1 : -1 });
  const way = was.value === value ? was.way : place > was.place ? 1 : -1;
  useEffect(() => {
    if (!on) return;
    // Placed at once the first time. After that it slides.
    const placed = line.placed;
    line.placed = true;
    const to = (v: Animated.Value, toValue: number) => animate(v, toValue, placed ? t : { ...t, reducedMotion: true }, 'moveFast', { layout: true });
    const move = Animated.parallel([to(line.x, on.x), to(line.width, on.width)]);
    move.start();
    scroll.current?.scrollTo({ x: Math.max(0, on.x - (wide.current - on.width) / 2), animated: placed && !t.reducedMotion });
    return () => move.stop();
  }, [on?.x, on?.width, line, t.reducedMotion, t.motion]);
  return (
    <View style={{ gap: t.space.block }}>
      <View>
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: t.border.divider, backgroundColor: t.color.line }} />
        <ScrollView ref={scroll} horizontal showsHorizontalScrollIndicator={false} onLayout={(e) => { wide.current = e.nativeEvent.layout.width; }}>
          <View accessibilityRole="tablist" accessibilityLabel={label} style={{ flexDirection: 'row', gap: t.space.block }}>
            {items.map((x) => {
              const mine = x === chosen;
              return (
                <Pressable
                  key={x.value}
                  accessibilityRole="tab"
                  accessibilityLabel={x.count === undefined ? x.label : `${x.label}, ${x.count}`}
                  accessibilityState={{ selected: mine }}
                  onLayout={(e) => { const { x: left, width } = e.nativeEvent.layout; setParts((was) => ({ ...was, [x.value]: { x: left, width } })); }}
                  onPress={() => { if (!mine) onChange(x.value); }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight, minHeight: Math.max(t.size.controlLg, t.target) }}
                >
                  <NativeText style={[t.text.button, { color: mine ? t.color.ink : t.color.inkMuted }]}>{x.label}</NativeText>
                  {x.count === undefined ? null : <NativeText style={[t.text.button, { color: t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{x.count}</NativeText>}
                </Pressable>
              );
            })}
            {on ? <Animated.View style={{ position: 'absolute', bottom: 0, left: line.x, width: line.width, height: t.border.focus, backgroundColor: t.color.ink }} /> : null}
          </View>
        </ScrollView>
      </View>
      <Layout.Provider value={{ row: false, stretch: true, edge: 'bare' }}><Beside id={chosen?.value ?? ''} way={way}>{chosen?.content}</Beside></Layout.Provider>
    </View>
  );
}
