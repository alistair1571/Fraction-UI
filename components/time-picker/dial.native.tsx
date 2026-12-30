import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text as NativeText, View } from 'react-native';
import { Button } from '../button/button.native';
import { useFollow, useSay } from '../shared/motion.native';
import { usePan } from '../shared/pan.native';
import { useTap, useTokens } from '../shared/provider.native';
import { Roll } from '../shared/roll.native';
import { useTween } from '../shared/tween';
import { halfOf, handOf, hourAllowed, hoursOn, knob, minutesOn, openAt, outer, shortWay, spot, timeAt, turned, two, type Limits, type Part } from './clock';
import { allowed, halves, minutes, show } from './times';

/** The numbers of one part. They shrink back and fade before the others come in. */
function Ring({ on, small, side, children }: { on: boolean; small: number; side: number; children: { key: number; words: string; x: number; y: number; off: boolean; small?: boolean; lit: boolean }[] }) {
  const t = useTokens();
  const seen = useFollow(on ? 1 : 0, on ? 'effect' : 'effectFast', { delay: on ? 90 : 0 });
  const grown = useFollow(on ? 1 : small, 'moveFast', { delay: on ? 90 : 0 });
  const box = t.space.section;
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, width: side, height: side, opacity: seen, transform: [{ scale: grown }] }}>
      {children.map((n) => <View key={n.key} style={{ position: 'absolute', left: n.x * side - box / 2, top: n.y * side - box / 2, width: box, height: box, alignItems: 'center', justifyContent: 'center', opacity: n.off ? 0.35 : 1 }}><NativeText allowFontScaling={false} style={[n.small ? t.text.caption : t.text.small, { color: n.lit ? t.color.onAction : n.small ? t.color.inkMuted : t.color.ink, fontVariant: ['tabular-nums'] }]}>{n.words}</NativeText></View>)}
    </Animated.View>
  );
}

/** A clock face to set a time on: the hour first, and then the minutes. */
export function Dial({ value, onPick, onDone, every = 5, locale, ...limits }: { value: string | null; onPick: (time: string) => void; onDone: () => void; every?: number; locale: string } & Limits) {
  const t = useTokens();
  const tap = useTap();
  const side = Math.min(280, t.width - 4 * t.space.inset);
  const [part, setPart] = useState<Part>('hour');
  const [held, setHeld] = useState(false);
  const [start] = useState(() => openAt(value, limits));
  const time = value ?? start;
  const now = useRef(time);
  useEffect(() => { now.current = time; });
  const twelve = halves(locale);
  const hour = Math.floor(minutes(time) / 60), minute = minutes(time) % 60;
  const half = hour < 12 ? 'am' : 'pm';
  const next = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(next.current), []);
  useSay(part === 'hour' ? 'Choose the hour' : 'Choose the minutes');
  const to = handOf(time, part, twelve);
  const angle = useRef(to.angle);
  angle.current = shortWay(angle.current, to.angle);
  const was = useRef(part);
  const [turn = 0, far = outer] = useTween([angle.current, to.far], () => { const swings = was.current !== part; was.current = part; return t.reducedMotion ? { ms: 0, curve: [0, 0, 1, 1] } : held ? t.motion.effectFast : swings ? t.motion.move : t.motion.moveFast; });
  const at = spot(turn, far);
  const pick = (x: string | undefined) => { if (!x || (x === now.current && value)) return; now.current = x; tap(); onPick(x); };
  const from = useRef({ x: 0, y: 0 });
  const read = (x: number, y: number, by: number) => pick(timeAt(x / side, y / side, now.current, part, twelve, by, limits));
  const pan = usePan({
    starts: true, takes: () => true, keeps: () => true,
    down: (e) => { clearTimeout(next.current); from.current = { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY }; read(from.current.x, from.current.y, Math.max(1, every)); },
    // A press lands on a round time. A finger that moves can have any.
    move: (_, g) => { if (Math.hypot(g.dx, g.dy) > 3) { setHeld(true); read(from.current.x + g.dx, from.current.y + g.dy, 1); } },
    up: () => { setHeld(false); if (part === 'hour') next.current = setTimeout(() => setPart('minute'), 220); },
    cancel: () => setHeld(false),
  });
  const shown = twelve ? String(hour % 12 || 12) : two(hour);
  const lit = (x: number, y: number) => Math.hypot(x - at.x, y - at.y) < knob * 0.7;
  const figure = (which: Part, words: string, n: number) => (
    <Pressable accessibilityRole="button" accessibilityLabel={`${words}, ${which}`} accessibilityState={{ selected: part === which }} onPress={() => { clearTimeout(next.current); setPart(which); }} style={{ paddingHorizontal: t.space.related, borderRadius: t.radius.control, backgroundColor: part === which ? t.color.sunken : 'transparent' }}>
      <Roll text={words} value={n} style={[t.text.figureLg, { color: part === which ? t.color.ink : t.color.inkMuted }]} />
    </Pressable>
  );
  return (
    <View style={{ alignItems: 'center', gap: t.space.group, paddingHorizontal: t.space.inset, paddingVertical: t.space.inset }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.pair }}>
        {figure('hour', shown, hour)}
        <NativeText accessible={false} style={[t.text.figureLg, { color: t.color.ink }]}>:</NativeText>
        {figure('minute', two(minute), minute)}
        {twelve ? <View style={{ marginLeft: t.space.tight, padding: t.space.pair, borderRadius: t.radius.button, backgroundColor: t.color.sunken }}>{(['am', 'pm'] as const).map((x) => { const can = !!halfOf(time, x, limits); return <Pressable key={x} accessibilityRole="button" accessibilityLabel={x} accessibilityState={{ selected: x === half, disabled: !can }} disabled={!can} hitSlop={t.space.pair} onPress={() => { if (x !== half) pick(halfOf(now.current, x, limits)); }} style={{ paddingHorizontal: t.space.related, paddingVertical: t.space.pair, borderRadius: t.radius.tag, backgroundColor: x === half ? t.color.action : 'transparent', opacity: can ? 1 : 0.5 }}><NativeText style={[t.text.button, { color: x === half ? t.color.onAction : t.color.inkMuted }]}>{x}</NativeText></Pressable>; })}</View> : null}
      </View>
      <View
        {...pan} accessible accessibilityRole="adjustable" accessibilityLabel={part === 'hour' ? 'Hour' : 'Minute'} accessibilityValue={{ min: 0, max: part === 'hour' ? 23 : 59, now: part === 'hour' ? hour : minute, text: show(time, locale) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={(e) => pick(turned(now.current, part, e.nativeEvent.actionName === 'increment' ? 1 : -1, limits))}
        style={{ width: side, height: side, borderRadius: side / 2, backgroundColor: t.color.sunken }}
      >
        {/* It turns about its middle, so it is drawn as long on the other side, with nothing there. */}
        <View pointerEvents="none" style={{ position: 'absolute', top: side / 2 - t.border.focus / 2, left: side / 2 - far * side, width: 2 * far * side, height: t.border.focus, transform: [{ rotate: `${turn - 90}deg` }] }}><View style={{ marginLeft: far * side, width: far * side, height: t.border.focus, backgroundColor: t.color.action }} /></View>
        <View pointerEvents="none" style={{ position: 'absolute', top: side / 2 - t.space.related / 2, left: side / 2 - t.space.related / 2, width: t.space.related, height: t.space.related, borderRadius: t.space.related, backgroundColor: t.color.action }} />
        <View pointerEvents="none" style={{ position: 'absolute', top: (at.y - knob) * side, left: (at.x - knob) * side, width: 2 * knob * side, height: 2 * knob * side, borderRadius: knob * side, backgroundColor: t.color.action }} />
        <Ring on={part === 'hour'} small={0.85} side={side}>{hoursOn(twelve, half).map((h) => ({ key: h.hour, words: h.words, x: h.x, y: h.y, small: h.small, off: !hourAllowed(h.hour, limits), lit: part === 'hour' && lit(h.x, h.y) }))}</Ring>
        <Ring on={part === 'minute'} small={1.12} side={side}>{minutesOn.map((m) => ({ key: m.minute, words: m.words, x: m.x, y: m.y, off: !allowed(`${two(hour)}:${m.words}`, limits.min, limits.max), lit: part === 'minute' && lit(m.x, m.y) }))}</Ring>
      </View>
      <View style={{ alignSelf: 'stretch' }}><Button label="Done" size="lg" fullWidth onPress={() => { if (!value) onPick(now.current); onDone(); }} /></View>
    </View>
  );
}
