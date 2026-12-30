import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text as NativeText, View } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { animate, useFollow } from '../shared/motion.native';
import { useHug, useTokens } from '../shared/provider.native';
import { controlSize, hitSlop } from '../shared/theme.native';
import type { SegmentedControlProps } from './segmented-control.props';

export { useAppearance } from './use-appearance.native';

export function SegmentedControl({ label, value, onChange, options, size = 'md', fullWidth, labels = 'all' }: SegmentedControlProps) {
  // Only the chosen one shows its word. There has to be an icon for the rest.
  const few = labels === 'chosen' && options.every((o) => o.icon);
  if (labels === 'chosen' && !few) console.error('SegmentedControl needs an icon on every option to show only the chosen word.');
  return few ? <Few {...{ label, value, onChange, options, size, ...(fullWidth ? { fullWidth } : {}) }} /> : <All {...{ label, value, onChange, options, size, ...(fullWidth ? { fullWidth } : {}) }} />;
}

function All({ label, value, onChange, options, size = 'md', fullWidth }: SegmentedControlProps) {
  const t = useTokens();
  const hug = useHug();
  const [parts, setParts] = useState<Record<string, { x: number; width: number }>>({});
  const tile = useRef({ x: new Animated.Value(0), width: new Animated.Value(0), placed: false }).current;
  const on = parts[value];
  useEffect(() => {
    if (!on) return;
    // Placed at once the first time. After that it slides.
    const placed = tile.placed;
    tile.placed = true;
    const to = (v: Animated.Value, toValue: number) => animate(v, toValue, placed ? t : { ...t, reducedMotion: true }, 'moveFast', { layout: true });
    const move = Animated.parallel([to(tile.x, on.x), to(tile.width, on.width)]);
    move.start();
    return () => move.stop();
  }, [on?.x, on?.width, tile, t.reducedMotion, t.motion]);
  const height = controlSize(t, size);
  const edge = 2 * t.space.pair;
  const radius = Math.max(0, t.radius.control - edge);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[{ flexDirection: 'row', minHeight: height, padding: edge, borderRadius: t.radius.control, backgroundColor: t.color.canvas, boxShadow: `inset 0 0 0 ${t.border.card}px ${t.color.lineSoft}` }, fullWidth ? { alignSelf: 'stretch' } : hug]}>
      {on ? <Animated.View style={{ position: 'absolute', top: edge, bottom: edge, left: tile.x, width: tile.width, borderWidth: t.border.card, borderColor: t.color.line, borderRadius: radius, backgroundColor: t.color.surface, boxShadow: t.shadow.control }} /> : null}
      {options.map((o) => (
        <Pressable
          key={o.value}
          accessibilityRole="radio"
          accessibilityLabel={o.label}
          accessibilityState={{ checked: o.value === value }}
          hitSlop={{ top: hitSlop(t, height), bottom: hitSlop(t, height) }}
          onLayout={(e) => { const { x, width } = e.nativeEvent.layout; setParts((was) => ({ ...was, [o.value]: { x, width } })); }}
          onPress={() => { if (o.value !== value) onChange(o.value); }}
          style={[{ flexDirection: 'row', gap: t.space.tight, alignItems: 'center', justifyContent: 'center', paddingHorizontal: t.space.group }, fullWidth && { flex: 1 }]}
        >
          {o.icon ? <Glyph name={o.icon} color={o.value === value ? t.color.ink : t.color.inkMuted} /> : null}
          <NativeText numberOfLines={1} style={[t.text.button, { color: o.value === value ? t.color.ink : t.color.inkMuted }]}>{o.label}</NativeText>
        </Pressable>
      ))}
    </View>
  );
}

/** An icon each, and the word on the chosen one. Its word is given the room of the widest, so the whole control keeps one width. */
function Few({ label, value, onChange, options, size = 'md', fullWidth }: SegmentedControlProps) {
  const t = useTokens();
  const hug = useHug();
  const [words, setWords] = useState<Record<string, number>>({});
  const [all, setAll] = useState(0);
  const height = controlSize(t, size);
  const edge = 2 * t.space.pair;
  const at = Math.max(0, options.findIndex((o) => o.value === value));
  const small = t.size.iconMd * t.fontScale + 2 * t.space.related;
  const word = Math.max(0, ...Object.values(words));
  const wide = fullWidth && all ? all - 2 * edge - (options.length - 1) * small : small + word + t.space.related + t.space.pair;
  const x = useFollow(edge + at * small, 'moveFast', { layout: true });
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} onLayout={(e) => setAll(e.nativeEvent.layout.width)} style={[{ flexDirection: 'row', minHeight: height, padding: edge, borderRadius: t.radius.control, backgroundColor: t.color.canvas, boxShadow: `inset 0 0 0 ${t.border.card}px ${t.color.lineSoft}` }, fullWidth ? { alignSelf: 'stretch' } : hug]}>
      <Animated.View style={{ position: 'absolute', top: edge, bottom: edge, left: x, width: wide, borderWidth: t.border.card, borderColor: t.color.line, borderRadius: Math.max(0, t.radius.control - edge), backgroundColor: t.color.surface, boxShadow: t.shadow.control }} />
      {options.map((o) => <Part key={o.value} width={o.value === value ? wide : small} on={o.value === value} option={o} slop={hitSlop(t, height)} onPress={() => { if (o.value !== value) onChange(o.value); }} onWord={(n) => setWords((was) => (was[o.value] === n ? was : { ...was, [o.value]: n }))} />)}
    </View>
  );
}
function Part({ width, on, option: o, slop, onPress, onWord }: { width: number; on: boolean; option: SegmentedControlProps['options'][number]; slop: number; onPress: () => void; onWord: (width: number) => void }) {
  const t = useTokens();
  const at = useFollow(width, 'moveFast', { layout: true });
  const color = on ? t.color.ink : t.color.inkMuted;
  return (
    <Animated.View style={{ width: at, overflow: 'hidden' }}>
      <Pressable accessibilityRole="radio" accessibilityLabel={o.label} accessibilityState={{ checked: on }} hitSlop={{ top: slop, bottom: slop }} onPress={onPress} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: t.space.related, paddingLeft: t.space.related }}>
        <Glyph name={o.icon!} color={color} />
        {/* The edge uncovers it. It does not fade. */}
        <NativeText numberOfLines={1} onLayout={(e) => onWord(Math.ceil(e.nativeEvent.layout.width))} style={[t.text.button, { color, flexShrink: 0 }]}>{o.label}</NativeText>
      </Pressable>
    </Animated.View>
  );
}
