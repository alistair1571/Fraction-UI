import { useMemo, useRef, useState } from 'react';
import { Animated, Pressable, Text as NativeText, View, type GestureResponderEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { animate, useFollow, useSay } from '../shared/motion.native';
import { Layout, useTokens } from '../shared/provider.native';
import { plainOf } from '../shared/same-letters';
import { blows, dustOver, gathers, nameOf, type SpoilerProps } from './spoiler.props';

const column = { row: false, stretch: true };
export function Spoiler({ block = false, shown, onShown, ...rest }: SpoilerProps) {
  const [own, setOwn] = useState(false);
  const is = shown ?? own;
  const turn = () => { setOwn(!is); onShown?.(!is); };
  return block ? <Covered {...rest} is={is} turn={turn} /> : <Inline {...rest} is={is} turn={turn} />;
}
type Inside = Pick<SpoilerProps, 'children' | 'about'> & { is: boolean; turn: () => void };

/** In a line it has to be text, so that it breaks with the other words. A phone reads a whole paragraph at once, so the real words are not in it until they are shown. */
function Inline({ children, about, is, turn }: Inside) {
  const t = useTokens();
  const words = plainOf(children) ?? '';
  useSay(is ? words : '');
  const dust = words.split(' ').map((w) => '░'.repeat(Math.max(1, Math.round(w.length * 0.8)))).join(' ');
  return <NativeText accessibilityRole="button" accessibilityLabel={is ? words : nameOf(about, false)} onPress={turn} style={is ? undefined : { color: t.color.inkMuted, backgroundColor: t.color.sunken }}>{is ? children : dust}</NativeText>;
}

const bands = 7;
/** Specks in rings round a point, so that they can go one ring after another. */
function ringsOf(w: number, h: number, from: { x: number; y: number }, seed: number): string[] {
  let s = seed * 97 + 3;
  const chance = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const far = Math.hypot(Math.max(from.x, w - from.x), Math.max(from.y, h - from.y)) || 1, out = Array.from({ length: bands }, () => '');
  // Fewer and larger than on the web, because a phone draws these as one shape.
  for (const p of dustOver([{ x: 0, y: 0, w, h }], true, chance, 5)) { const size = (p.size + 0.4).toFixed(1); out[Math.min(bands - 1, Math.floor((Math.hypot(p.x - from.x, p.y - from.y) / far) * bands + p.late * 0.8))] += `M${p.x.toFixed(1)} ${p.y.toFixed(1)}h${size}v${size}h-${size}z`; }
  return out;
}
function Covered({ children, about, is, turn }: Inside) {
  const t = useTokens();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [from, setFrom] = useState<{ x: number; y: number }>();
  const at = useRef(new Animated.Value(is ? 1 : 0)).current;
  const words = useFollow(is ? 1 : 0, 'effectSlow');
  const first = useRef(is);
  const middle = { x: size.w / 2, y: size.h / 2 };
  const rings = useMemo(() => (size.w ? ringsOf(size.w, size.h, from ?? middle, about.length) : []), [size.w, size.h, from?.x, from?.y, about.length]);
  // It starts as soon as it is drawn with the rings round the finger.
  if (first.current !== is) {
    first.current = is;
    if (t.reducedMotion) animate(at, is ? 1 : 0, t, 'effect').start();
    else Animated.timing(at, { toValue: is ? 1 : 0, duration: is ? blows(true) : gathers, useNativeDriver: true }).start();
  }
  useSay(is ? `${about}, shown` : '');
  const press = (e?: GestureResponderEvent) => { const { locationX: x, locationY: y } = e?.nativeEvent ?? {}; setFrom(x || y ? { x: x!, y: y! } : undefined); turn(); };
  return (
    <View onLayout={(e) => { const { width: w, height: h } = e.nativeEvent.layout; setSize({ w, h }); }} style={{ overflow: 'hidden', borderRadius: t.radius.card, backgroundColor: t.color.sunken }}>
      <Animated.View {...(is ? {} : { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const)} style={{ opacity: words }}><Layout.Provider value={column}>{children}</Layout.Provider></Animated.View>
      {rings.map((d, i) => {
        const begins = (i / bands) * 0.7;
        return (
          <Animated.View key={i} pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, opacity: at.interpolate({ inputRange: [begins, begins + 0.3], outputRange: [1, 0], extrapolate: 'clamp' }), transform: t.reducedMotion ? [] : [{ scale: at.interpolate({ inputRange: [begins, begins + 0.3], outputRange: [1, 1.06], extrapolate: 'clamp' }) }] }}>
            <Svg accessible={false} width={size.w} height={size.h}><Path d={d} fill={t.color.inkMuted} fillOpacity={0.75} /></Svg>
          </Animated.View>
        );
      })}
      <Pressable accessibilityRole="button" accessibilityLabel={nameOf(about, is)} onPress={press} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center', padding: t.space.group }}>
        {is ? null : <View pointerEvents="none" style={{ paddingVertical: t.space.tight, paddingHorizontal: t.space.group, borderRadius: t.radius.button, backgroundColor: t.color.surface }}><NativeText style={[t.text.button, { color: t.color.ink, textAlign: 'center' }]}>{about}</NativeText></View>}
      </Pressable>
    </View>
  );
}
