import { useEffect, useRef, useState } from 'react';
import { Animated, I18nManager, PanResponder, Text as NativeText, View, type GestureResponderEvent } from 'react-native';
import { animate, useFollow, useSay } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { useTween } from '../shared/tween';
import { bend, nearness, stretch } from './feel';
import { Head, Hint } from './head.native';
import { Ruler } from './ruler.native';
import { moveTo, nearest, same, snap } from './slide';
import { columnsOf } from './spread';
import type { Amount, AnySlider, SliderProps } from './slider.props';
import { Whole } from './whole.native';

const size = (t: ReturnType<typeof useTokens>) => t.size.iconLg - t.space.pair * 2;

function Handle({ at, pull, met, part, held, off, label, min, max, now, text, by }: { at: Animated.Value; pull: Animated.Value; met: Animated.Value; /** Where it stands from the left, from 0 to 1. The further along the line, the further it is carried. */ part: number; held: boolean; off: boolean; label: string; min: number; max: number; now: number; text: string; by: (n: 1 | -1) => void }) {
  const t = useTokens();
  const side = size(t);
  // It grows under the finger, and springs back.
  const grow = useFollow(held ? 1.25 : 1, 'touch', { layout: true });
  return (
    <Animated.View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityState={{ disabled: off }}
      accessibilityValue={{ min, max, now, text }}
      accessibilityActions={off ? [] : [{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => by(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
      style={{ position: 'absolute', left: at.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }), width: side, height: side, marginLeft: -side / 2, borderRadius: side / 2, borderWidth: t.border.focus, borderColor: off ? t.color.inkMuted : t.color.ink, backgroundColor: t.color.surface, transform: [{ translateX: met }, { translateX: pull.interpolate({ inputRange: [-16, 0, 16], outputRange: [-16 * (1 - part), 0, 16 * part] }) }, { scale: grow }] }}
    />
  );
}

function Column({ high, on, tall, at }: { high: number; on: boolean; tall: number; /** Under a lens each has a place of its own. */ at?: { from: number; wide: number } | undefined }) {
  const t = useTokens();
  const h = useFollow(high * tall, 'move', { layout: true });
  return <Animated.View style={{ ...(at ? { position: 'absolute', bottom: 0, [I18nManager.isRTL ? 'right' : 'left']: `${at.from}%`, width: `${at.wide * 0.8}%` } : { flex: 1 }), height: h, borderTopLeftRadius: t.space.pair, borderTopRightRadius: t.space.pair, backgroundColor: on ? t.color.data1 : t.color.dataRest }} />;
}

export function Slider(props: SliderProps) {
  const p = props as AnySlider;
  if (p.look === 'ruler' && !Array.isArray(p.value)) return <Ruler {...p} />;
  return p.whole && Array.isArray(p.value) ? <Whole {...p} value={p.value} /> : <Line {...p} />;
}
const still = { ms: 0, curve: [0, 0, 1, 1] } as const;

function Line({ label, value, onChange, onEnd, min = 0, max = 100, step = 1, show = String, spread, hint, lens: wanted, disabled }: AnySlider) {
  const t = useTokens();
  const [held, setHeld] = useState<0 | 1>();
  // The columns are for the eye, so the count in the hint is said instead, once people stop.
  useSay(spread && hint ? hint : '', 600);
  const wide = useRef(1);
  const [across, setAcross] = useState(320);
  const pull = useRef(new Animated.Value(0)).current;
  const met = useRef(new Animated.Value(0)).current;
  /** Where the finger is, from 0 to 1. Only a lens needs it, as it would show the handle jumping from step to step. */
  const [hand, setHand] = useState(0);
  const now = useRef(value);
  useEffect(() => { now.current = value; });
  const range = Array.isArray(value);
  const both = range ? value : [value];
  const share = (n: number) => (max > min ? (Math.min(max, Math.max(min, n)) - min) / (max - min) : 0);
  const lens = !!wanted && !!spread && !t.reducedMotion;
  const [open = 0] = useTween([lens && held !== undefined ? 1 : 0], () => (t.reducedMotion ? still : t.motion.moveFast));
  const middle = held === undefined ? hand : Math.min(1, Math.max(0, hand));
  const seen = (n: number) => bend(n, middle, open);
  const place = (i: number) => (open && i === held ? middle : seen(share(both[i]!))) * 100;
  // It keeps up with a finger, and glides when the line is pressed.
  const move = { held: held !== undefined || open > 0, layout: true };
  const low = useFollow(place(0), 'moveFast', move);
  const high = useFollow(place(both.length - 1), 'moveFast', move);
  /** Past its end the line follows the finger a little, and springs back. */
  const give = (by: number, on = pull) => { if (t.reducedMotion) return; if (by) on.setValue(by); else animate(on, 0, t, 'touch', { layout: true }).start(); };

  const set = (which: 0 | 1, n: number) => {
    const next = moveTo(now.current, which, snap(n, min, max, step));
    if (same(next, now.current)) return false;
    now.current = next;
    onChange(next);
    return true;
  };
  const side = size(t);
  const partAt = (x: number) => { const part = (x - side / 2) / wide.current; return I18nManager.isRTL ? 1 - part : part; };
  const under = (x: number) => min + partAt(x) * (max - min);
  const drag = useRef<{ which: 0 | 1; from: Amount; x: number; moving: boolean; over?: boolean; met?: boolean } | null>(null);
  const work = {
    down: (e: GestureResponderEvent) => { const x = e.nativeEvent.locationX; drag.current = { which: nearest(now.current, under(x)), from: now.current, x, moving: false }; },
    move: (dx: number, dy: number) => {
      const d = drag.current;
      if (!d) return;
      // A finger that goes mostly up or down is scrolling the page.
      if (!d.moving) { if (Math.abs(dx) < t.space.pair * 2 || Math.abs(dx) <= Math.abs(dy)) return; d.moving = true; setHeld(d.which); }
      const part = partAt(d.x + dx);
      if (lens) { const other = Array.isArray(now.current) ? share(now.current[d.which ? 0 : 1]) : undefined; setHand(Math.min(d.which === 0 && other !== undefined ? other : 1, Math.max(d.which === 1 && other !== undefined ? other : 0, part))); }
      set(d.which, under(d.x + dx));
      const over = (part < 0 ? part : part > 1 ? part - 1 : 0) * wide.current * (I18nManager.isRTL ? -1 : 1);
      if (over || d.over) give(stretch(over));
      // Against the other handle of a range, both give a little.
      const pair = now.current;
      const past = Array.isArray(pair) && pair[0] === pair[1] && !over ? part - share(pair[0]) : 0;
      const against = d.which ? Math.min(0, past) : Math.max(0, past);
      if (against || d.met) give(stretch(against * wide.current * (I18nManager.isRTL ? -1 : 1)) / 3, met);
      d.met = !!against;
      d.over = !!over;
    },
    up: (dx: number, dy: number) => {
      const d = drag.current;
      drag.current = null;
      setHeld(undefined);
      if (!d) return;
      if (d.over) give(0);
      if (d.met) give(0, met);
      if (!d.moving && Math.abs(dx) < t.space.pair * 4 && Math.abs(dy) < t.space.pair * 4) set(d.which, under(d.x));
      if (!same(d.from, now.current)) onEnd?.(now.current);
    },
    cancel: () => { const d = drag.current; drag.current = null; setHeld(undefined); if (d?.over) give(0); if (d?.met) give(0, met); if (d && !same(d.from, now.current)) onEnd?.(now.current); },
    off: !!disabled,
  };
  // The responder is made once, and always calls the newest of these.
  const latest = useRef(work);
  latest.current = work;
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => !latest.current.off,
    onMoveShouldSetPanResponder: (_, g) => !latest.current.off && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderTerminationRequest: () => !drag.current?.moving,
    onPanResponderGrant: (e) => latest.current.down(e),
    onPanResponderMove: (_, g) => latest.current.move(g.dx, g.dy),
    onPanResponderRelease: (_, g) => latest.current.up(g.dx, g.dy),
    onPanResponderTerminate: () => latest.current.cancel(),
  })).current;
  const by = (which: 0 | 1) => (n: 1 | -1) => {
    if (set(which, (Array.isArray(now.current) ? now.current[which] : now.current) + n * step)) onEnd?.(now.current);
    else { give(4 * n * (I18nManager.isRTL ? -1 : 1)); give(0); }
  };
  const length = range ? Animated.subtract(high, low) : high;
  const ink = disabled ? t.color.inkMuted : t.color.ink;
  const line = 2 * t.space.pair, tall = spread ? t.size.controlLg * 1.2 : 0;
  const handle = (which: 0 | 1, at: Animated.Value) => (
    <Handle key={which} at={at} pull={pull} met={met} part={I18nManager.isRTL ? 1 - share(both[which] ?? both[0]!) : share(both[which] ?? both[0]!)} held={held === which} off={!!disabled} label={[range ? `${label}, ${which ? 'highest' : 'lowest'}` : label, hint].filter(Boolean).join('. ')} min={range && which ? both[0]! : min} max={range && !which ? both[1]! : max} now={range ? both[which]! : both[0]!} text={show(range ? both[which]! : both[0]!)} by={by(which)} />
  );
  return (
    <View style={{ minWidth: t.target * 4 }}>
      <Head label={label} values={both} show={show} still={held !== undefined} off={!!disabled} />
      <View {...pan.panHandlers} style={{ height: t.target + tall, justifyContent: 'flex-end', paddingBottom: (t.target - side) / 2, paddingHorizontal: side / 2 }}>
        <View pointerEvents="none" onLayout={(e) => { wide.current = e.nativeEvent.layout.width || 1; setAcross(wide.current); }} style={{ height: side, justifyContent: 'center' }}>
          {spread ? <View style={{ position: 'absolute', left: 0, right: 0, bottom: side / 2 + 2 * t.space.pair, flexDirection: 'row', alignItems: 'flex-end', height: tall, gap: t.space.pair / 2 }}>{columnsOf(spread, range ? share(both[0]!) * 100 : 0, share(both.at(-1)!) * 100).map((c, i) => { const from = seen(i / spread.length) * 100; return <Column key={i} high={c.high} on={c.on && !disabled} tall={tall} at={wanted ? { from, wide: seen((i + 1) / spread.length) * 100 - from } : undefined} />; })}</View> : null}
          <Animated.View style={{ height: line, transform: [{ translateX: Animated.divide(pull, 2) }, { scaleX: pull.interpolate({ inputRange: [-16, 0, 16], outputRange: [1 + 16 / across, 1, 1 + 16 / across] }) }, { scaleY: pull.interpolate({ inputRange: [-16, 0, 16], outputRange: [0.56, 1, 0.56] }) }] }}>
            {/* The line runs to the edges of the words above it. The middle of the handle stops half its own width before them. */}
            <View style={{ position: 'absolute', left: -side / 2, right: -side / 2, height: line, borderRadius: line / 2, backgroundColor: t.color.controlLine }} />
            {range ? null : <View style={{ position: 'absolute', left: -side / 2, width: side / 2 + line / 2, height: line, borderRadius: line / 2, backgroundColor: ink }} />}
            <Animated.View style={{ position: 'absolute', height: line, borderRadius: line / 2, backgroundColor: ink, left: range ? low.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) : 0, width: (length as Animated.Value).interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'], extrapolate: 'clamp' }) }} />
          </Animated.View>
          {range ? [handle(0, low), handle(1, high)] : handle(0, high)}
        </View>
      </View>
      {wanted && spread ? (
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: t.size.iconLg * t.fontScale, marginHorizontal: side / 2 }}>
          {[0, 0.5, 1].map((x) => {
            const n = snap(min + x * (max - min), min, max, step), at = seen(share(n)), grown = nearness(share(n), middle, open);
            // The first starts at its place and the last ends there, so none hangs over the side.
            return <NativeText key={x} numberOfLines={1} style={[t.text.caption, { position: 'absolute', left: `${(I18nManager.isRTL ? 1 - at : at) * 100}%`, color: grown > 0.45 ? t.color.ink : t.color.inkMuted, fontVariant: ['tabular-nums'], transform: [{ translateX: `${-100 * (I18nManager.isRTL ? 1 - at : at)}%` }, { scale: 1 + 0.45 * grown }] }]}>{show(n)}</NativeText>;
          })}
        </View>
      ) : null}
      <Hint hint={hint} />
    </View>
  );
}
