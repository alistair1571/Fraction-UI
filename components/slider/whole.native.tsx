import { useEffect, useRef, useState } from 'react';
import { Animated, I18nManager, View } from 'react-native';
import { useFollow, useSay } from '../shared/motion.native';
import { sideways, usePan } from '../shared/pan.native';
import { useTokens } from '../shared/provider.native';
import { carry } from './feel';
import { Head, Hint } from './head.native';
import { same, snap } from './slide';
import { columnsOf } from './spread';
import type { AnySlider } from './slider.props';

/** A range in a frame that can be picked up, or made longer by its ends. */
export function Whole({ label, value, onChange, onEnd, min = 0, max = 100, step = 1, show = String, spread, hint, disabled }: AnySlider & { value: [number, number] }) {
  const t = useTokens();
  useSay(spread && hint ? hint : '', 600);
  const [wide, setWide] = useState(1);
  const now = useRef(value);
  useEffect(() => { now.current = value; });
  const [free, setFree] = useState<[number, number]>();
  const [part, setPart] = useState<0 | 1 | 2>();
  const drag = useRef<{ part: 0 | 1 | 2; start: [number, number]; from: [number, number]; x: number; moving: boolean } | null>(null);
  const share = (n: number) => (max > min ? (Math.min(max, Math.max(min, n)) - min) / (max - min) : 0);
  const land = ([a, b]: [number, number], which: 0 | 1 | 2): [number, number] => {
    if (which === 0) return [Math.min(snap(a, min, max, step), b - step), b];
    if (which === 2) return [a, Math.max(snap(b, min, max, step), a + step)];
    const low = snap(a, min, max, step);
    return [low, Number((low + b - a).toFixed(6))];
  };
  const choose = (next: [number, number]) => { if (same(next, now.current)) return false; now.current = next; onChange(next); return true; };
  const end = () => { const d = drag.current; drag.current = null; setFree(undefined); setPart(undefined); if (d && !same(d.from, now.current)) onEnd?.(now.current); };
  const way = I18nManager.isRTL ? -1 : 1;
  const pan = usePan({
    starts: !disabled, takes: (g) => !disabled && sideways(g), keeps: () => !!drag.current?.moving,
    down: (e) => {
      const x = I18nManager.isRTL ? wide - e.nativeEvent.locationX : e.nativeEvent.locationX;
      const [a, b] = now.current.map((n) => share(n) * wide) as [number, number];
      // An end takes a thumb. In a short frame half of it is left for the middle.
      const reach = Math.min(t.target / 2, Math.max(t.space.group, (b - a) / 4));
      drag.current = { part: Math.abs(x - a) <= reach && Math.abs(x - a) <= Math.abs(x - b) ? 0 : Math.abs(x - b) <= reach ? 2 : 1, start: now.current, from: now.current, x, moving: false };
    },
    move: (_, g) => {
      const d = drag.current;
      if (!d) return;
      if (!d.moving) { if (!sideways(g)) return; d.moving = true; setPart(d.part); }
      const next = carry(d.start, d.part, d.start[d.part === 2 ? 1 : 0] + ((g.dx * way) / wide) * (max - min), min, max, step);
      setFree(next);
      choose(land(next, d.part));
    },
    up: (_, g) => {
      const d = drag.current;
      const at = d ? min + (d.x / wide) * (max - min) : 0;
      // A press outside brings all of it there.
      if (d && !d.moving && Math.abs(g.dy) < t.space.related && (at < now.current[0] || at > now.current[1])) choose(land(carry(now.current, 1, at - (now.current[1] - now.current[0]) / 2, min, max, step), 1));
      end();
    },
    cancel: end,
  });
  const by = (which: 0 | 1 | 2) => (n: number) => { if (choose(land(carry(now.current, which, now.current[which === 2 ? 1 : 0] + n * step, min, max, step), which))) onEnd?.(now.current); };
  const [a, b] = free ?? value;
  const how = { held: free !== undefined, layout: true };
  const low = useFollow(share(a) * wide, 'moveFast', how), high = useFollow(share(b) * wide, 'moveFast', how);
  const ink = disabled ? t.color.inkMuted : t.color.action;
  const tall = t.size.controlLg * (spread ? 3 : 1);
  const long = value[1] - value[0];
  const stops = [
    { name: 'start', now: value[0], min, max: value[1] - step, says: show(value[0]) },
    { name: 'all of it', now: value[0], min, max: max - long, says: `${show(value[0])} to ${show(value[1])}` },
    { name: 'end', now: value[1], min: value[0] + step, max, says: show(value[1]) },
  ];
  const side = I18nManager.isRTL ? 'right' : 'left';
  return (
    <View style={{ minWidth: t.target * 4 }}>
      <Head label={label} values={value} show={show} still={free !== undefined} off={!!disabled} />
      <View {...pan} style={{ height: tall, marginVertical: t.space.related, marginHorizontal: t.space.related }}>
        <View pointerEvents="none" onLayout={(e) => setWide(e.nativeEvent.layout.width || 1)} style={{ flex: 1, borderRadius: t.radius.button, backgroundColor: spread ? 'transparent' : t.color.sunken }}>
          {spread ? <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: t.space.pair / 2, paddingTop: t.space.related }}>{columnsOf(spread, share(value[0]) * 100, share(value[1]) * 100).map((c, i) => <View key={i} style={{ flex: 1, height: `${c.high * 100}%`, borderTopLeftRadius: t.space.pair, borderTopRightRadius: t.space.pair, backgroundColor: c.on && !disabled ? t.color.data1 : t.color.dataRest }} />)}</View> : null}
          <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, [side]: low, width: Animated.subtract(high, low), borderWidth: t.border.focus, borderColor: ink, borderRadius: t.radius.button }}>
            {stops.map((s, i) => {
              const which = i as 0 | 1 | 2;
              return (
                <Grip key={s.name} held={part === which} at={which} color={ink}
                  label={[`${label}, ${s.name}`, hint].filter(Boolean).join('. ')} off={!!disabled} value={{ min: s.min, max: s.max, now: s.now, text: s.says }} by={by(which)} />
              );
            })}
          </Animated.View>
        </View>
      </View>
      <Hint hint={hint} />
    </View>
  );
}
function Grip({ at, held, color, label, off, value, by }: { at: 0 | 1 | 2; held: boolean; color: string; label: string; off: boolean; value: { min: number; max: number; now: number; text: string }; by: (n: number) => void }) {
  const t = useTokens();
  const grow = useFollow(held ? 1.15 : 1, 'touch', { layout: true });
  const tint = useFollow(held ? 0.14 : 0, 'effectFast', { layout: true });
  const says = { accessible: true, accessibilityRole: 'adjustable', accessibilityLabel: label, accessibilityState: { disabled: off }, accessibilityValue: value, accessibilityActions: off ? [] : [{ name: 'increment' }, { name: 'decrement' }], onAccessibilityAction: (e: { nativeEvent: { actionName: string } }) => by(e.nativeEvent.actionName === 'increment' ? 1 : -1) } as const;
  if (at === 1) return <View {...says} style={{ flex: 1 }}><Animated.View style={{ flex: 1, backgroundColor: t.color.data1, opacity: tint }} /></View>;
  const side = (at === 0) !== I18nManager.isRTL ? 'left' : 'right';
  return (
    <Animated.View {...says} style={{ position: 'absolute', zIndex: 1, top: '50%', marginTop: -t.size.controlSm / 2 - t.border.focus / 2, [side]: -t.space.tight - t.border.focus / 2, width: t.space.group, height: t.size.controlSm, alignItems: 'center', justifyContent: 'center', borderRadius: t.radius.button, backgroundColor: color, transform: [{ scale: grow }] }}>
      <View style={{ width: t.space.pair, height: t.space.group, borderRadius: t.space.pair, backgroundColor: t.color.onAction }} />
    </Animated.View>
  );
}
