import { useEffect, useRef, useState } from 'react';
import { Animated, Keyboard, Platform, Pressable, Text as NativeText, View } from 'react-native';
import { face, named } from '../count-badge/count-badge.props';
import { Glyph } from '../icon/icon.native';
import { animate, Enter, useFollow, useMoved } from '../shared/motion.native';
import { useGo, useTokens } from '../shared/provider.native';
import type { TabBarProps } from './tab-bar.props';

function Tab({ item, on, onPress }: { item: TabBarProps['items'][number]; on: boolean; onPress: () => void }) {
  const t = useTokens();
  const [pressed, setPressed] = useState(false);
  const down = useFollow(pressed ? 1 : 0, 'touch');
  const count = item.count && item.count > 0 ? item.count : 0;
  const moved = useMoved(count);
  const color = on ? t.color.ink : t.color.inkMuted;
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={count ? named(item.label, count, item.countLabel ?? 'new') : item.label}
      accessibilityState={{ selected: on }}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={onPress}
      style={{ flex: 1, alignItems: 'center', gap: t.space.pair, minHeight: t.size.row }}
    >
      <Animated.View style={{ height: t.size.iconLg + 3 * t.space.pair, justifyContent: 'center', transform: [{ scale: down.interpolate({ inputRange: [0, 1], outputRange: [1, t.reducedMotion ? 1 : 0.86] }) }] }}>
        <Glyph name={item.icon} size="lg" color={color} />
        {count ? (
          <View style={{ position: 'absolute', left: '55%', bottom: '52%' }}>
            <Enter key={face(count)} as="pop" still={!moved}><View style={{ minWidth: t.size.iconMd, alignItems: 'center', paddingHorizontal: t.space.pair * 2, borderRadius: t.size.iconMd, backgroundColor: t.color.action }}><NativeText allowFontScaling={false} style={[t.text.micro, { color: t.color.onAction, fontVariant: ['tabular-nums'] }]}>{face(count)}</NativeText></View></Enter>
          </View>
        ) : null}
      </Animated.View>
      <NativeText numberOfLines={1} maxFontSizeMultiplier={1.3} style={[t.text.micro, { color }]}>{item.label}</NativeText>
    </Pressable>
  );
}

export function TabBar({ items, value, onChange, label = 'Main' }: TabBarProps) {
  const t = useTokens();
  const go = useGo();
  const [width, setWidth] = useState(0);
  const [away, setAway] = useState(false);
  // On Android it would ride up on the keyboard. On an iPhone the keyboard covers it.
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subs = [Keyboard.addListener('keyboardDidShow', () => setAway(true)), Keyboard.addListener('keyboardDidHide', () => setAway(false))];
    return () => subs.forEach((s) => s.remove());
  }, []);
  const at = Math.max(0, items.findIndex((x) => x.value === value));
  const part = width / items.length;
  const tile = 2 * t.size.iconLg + t.space.tight;
  const x = useRef(new Animated.Value(0)).current;
  const stretch = useRef(new Animated.Value(0)).current;
  const placed = useRef(false);
  useEffect(() => {
    if (!width) return;
    const to = part * at + (part - tile) / 2;
    if (!placed.current || t.reducedMotion) { placed.current = true; x.setValue(to); return; }
    // It stretches on the way.
    const half = (toValue: number) => Animated.timing(stretch, { toValue, duration: t.motion.step * 3, useNativeDriver: true });
    const move = Animated.parallel([animate(x, to, t, 'moveFast'), Animated.sequence([half(1), half(0)])]);
    move.start();
    return () => { move.stop(); stretch.setValue(0); };
  }, [at, width, part, tile, x, stretch, t.reducedMotion, t.motion]);
  if (away) return null;
  return (
    <View style={{ paddingTop: t.space.tight, paddingBottom: Platform.OS === 'ios' ? 4 * t.space.tight : t.space.tight, borderTopWidth: t.border.divider, borderColor: t.color.line, backgroundColor: t.color.surface }}>
      <View accessibilityRole="tablist" accessibilityLabel={label} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ flexDirection: 'row', width: '100%', maxWidth: t.breakpoints.medium, alignSelf: 'center' }}>
        {width ? <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: tile, height: t.size.iconLg + 3 * t.space.pair, borderRadius: t.radius.control, backgroundColor: t.color.sunken, transform: [{ translateX: x }, { scaleX: stretch.interpolate({ inputRange: [0, 1], outputRange: [1, 1.24] }) }] }} /> : null}
        {items.map((item) => <Tab key={item.value} item={item} on={item.value === value} onPress={() => { onChange(item.value); if (item.href !== undefined && item.value !== value) go(item.href); }} />)}
      </View>
    </View>
  );
}
