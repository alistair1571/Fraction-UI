import { useEffect, useRef, useState } from 'react';
import { Animated, I18nManager, Text as NativeText, View } from 'react-native';
import { useCoast } from '../shared/coast';
import { sideways, usePan } from '../shared/pan.native';
import { useTap, useTokens } from '../shared/provider.native';
import { Roll } from '../shared/roll.native';
import { gives, marksOf, runOn } from './feel';
import { Hint } from './head.native';
import { snap } from './slide';
import type { AnySlider } from './slider.props';

/** The mark stays in the middle and the scale moves under it. */
export function Ruler({ label, value: given, onChange, onEnd, min = 0, max = 100, step = 1, show = String, hint, disabled }: AnySlider) {
  const t = useTokens();
  const tap = useTap();
  const value = Array.isArray(given) ? given[0] : given;
  const last = Math.max(1, Math.round((max - min) / step));
  const at = (n: number) => Math.min(last, Math.max(0, (n - min) / step));
  const amount = (x: number) => snap(min + Math.round(Math.min(last, Math.max(0, x))) * step, min, max, step);
  const gap = (t.size.iconLg * 5) / 12;
  const way = I18nManager.isRTL ? -1 : 1;
  const [wide, setWide] = useState(320);
  const [first] = useState(() => at(value));
  const place = useRef(new Animated.Value(first)).current;
  const now = useRef(value);
  const from = useRef(value);
  const begun = useRef(0);
  const tapped = useRef(0);
  const chooses = useRef(false);
  const tenth = useRef(Math.round(first / 10));
  const [busy, setBusy] = useState(false);
  const [near, setNear] = useState(() => Math.round(first / 10) * 10);
  const choose = (n: number) => { if (n === now.current) return; now.current = n; onChange(n); };
  const coast = useCoast(first, (x) => {
    place.setValue(x);
    setNear(Math.round(x / 10) * 10);
    if (!chooses.current) return;
    // Each tenth mark is felt as it passes the middle.
    const ten = Math.floor((min / step + x) / 10);
    if (ten !== tenth.current) { tenth.current = ten; tap(); }
    choose(amount(x));
  });
  const long = (ms: number) => (t.reducedMotion ? 0 : ms);
  const rest = () => { chooses.current = false; setBusy(false); if (from.current !== now.current) onEnd?.(now.current); from.current = now.current; };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- only when it is set from outside, or has come to rest
  useEffect(() => { now.current = value; if (!busy) { from.current = value; coast.to(at(value), long(350)); } }, [value, busy, min, max, step]);
  const go = (n: number) => { from.current = now.current; choose(snap(n, min, max, step)); coast.to(at(now.current), long(350)); rest(); };
  const pan = usePan({
    starts: !disabled, takes: (g) => !disabled && sideways(g), keeps: () => chooses.current,
    down: () => { coast.stop(); begun.current = coast.at; },
    move: (_, g) => {
      if (!chooses.current) { if (!sideways(g)) return; chooses.current = true; tenth.current = Math.floor((min / step + coast.at) / 10); from.current = now.current; setBusy(true); }
      coast.set(gives(begun.current - (g.dx * way) / gap, last));
    },
    up: (e, g) => {
      if (chooses.current) { const run = runOn(coast.at, t.reducedMotion ? 0 : (-g.vx * way) / gap, last); coast.to(run.to, long(run.ms), rest); return; }
      if (Math.abs(g.dy) > t.space.related) { coast.to(at(now.current), long(200)); return; }
      const again = Date.now() - tapped.current < 350;
      tapped.current = Date.now();
      go(again && min < 0 && max > 0 ? 0 : amount(coast.at + ((e.nativeEvent.locationX - wide / 2) * way) / gap));
    },
    cancel: () => { if (chooses.current) coast.to(Math.round(at(now.current)), long(200), rest); },
  });
  const half = Math.ceil(wide / 2 / gap);
  const ink = disabled ? t.color.inkMuted : t.color.ink;
  return (
    <View style={{ alignItems: 'center', gap: t.space.pair, minWidth: t.target * 4 }}>
      <NativeText accessible={false} style={[t.text.strong, { color: ink }]}>{label}</NativeText>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><Roll text={show(value)} value={value} still={busy} style={[t.text.figureLg, { color: ink }]} /></View>
      <View
        {...pan} accessible accessibilityRole="adjustable" accessibilityLabel={[label, hint].filter(Boolean).join('. ')} accessibilityState={{ disabled: !!disabled }} accessibilityValue={{ min, max, now: value, text: show(value) }}
        accessibilityActions={disabled ? [] : [{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={(e) => go(now.current + (e.nativeEvent.actionName === 'increment' ? step : -step))}
        onLayout={(e) => setWide(e.nativeEvent.layout.width || 320)} style={{ alignSelf: 'stretch', height: t.size.row + t.space.inset, overflow: 'hidden' }}
      >
        <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', transform: [{ translateX: Animated.multiply(place, -gap * way) }] }}>
          {marksOf(near - half - 10, near + half + 10, min, max, step).map((m) => (
            // Towards the sides they run out of sight.
            <Animated.View key={m.n} style={{ position: 'absolute', top: t.space.related, left: m.n * gap * way, opacity: place.interpolate({ inputRange: [m.n - half, m.n - half / 2, m.n + half / 2, m.n + half], outputRange: [0, 1, 1, 0], extrapolate: 'clamp' }) }}>
              <View style={{ width: t.border.card, height: t.space.group * (m.size === 'tall' ? 2 : m.size === 'half' ? 1.5 : 1), backgroundColor: m.size === 'tall' ? ink : t.color.dataRest }} />
              {m.none ? <View style={{ position: 'absolute', top: -3 * t.space.pair, left: -1.5 * t.space.pair, width: 2 * t.space.pair, height: 2 * t.space.pair, borderRadius: t.space.pair, backgroundColor: ink }} /> : null}
              {m.words !== undefined ? <NativeText numberOfLines={1} style={[t.text.caption, { position: 'absolute', top: t.space.group * 2 + t.space.tight, left: -4 * gap, width: 8 * gap, textAlign: 'center', color: t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{m.words}</NativeText> : null}
            </Animated.View>
          ))}
        </Animated.View>
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: '50%', marginLeft: -0.75 * t.space.pair, width: 1.5 * t.space.pair, height: t.size.controlMd, borderRadius: t.space.pair, backgroundColor: disabled ? t.color.inkMuted : t.color.data1, boxShadow: `0 0 0 ${t.border.focus}px ${t.color.surface}` }} />
      </View>
      <Hint hint={hint} />
    </View>
  );
}
