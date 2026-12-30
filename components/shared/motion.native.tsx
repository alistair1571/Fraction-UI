import { useEffect, useRef, useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { AccessibilityInfo, Animated, Easing, LayoutAnimation, Pressable, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { useTokens } from './provider.native';
import type { Tokens } from './theme.native';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type How = Exclude<keyof Tokens['motion'], 'step' | 'pressScale'>;
interface Way { /** How fast it was already going, in units a second. A finger that lets go hands its speed on. */ velocity?: number | { x: number; y: number }; delay?: number; /** For widths, heights and colours, which the phone's fast path cannot move. */ layout?: boolean; /** Ends on time. A spring takes a moment longer to come to rest, which is too long when something waits for it. */ timed?: boolean }
/** Moves a value by a motion token. What moves is a spring, so it can be caught and turned round on the way. With reduced motion only effects take time. */
export function animate(value: Animated.Value | Animated.ValueXY, toValue: number | { x: number; y: number }, t: Tokens, how: How, { velocity, delay = 0, layout = false, timed = false }: Way = {}): Animated.CompositeAnimation {
  const m: { ms: number; curve: readonly [number, number, number, number]; spring?: { stiffness: number; damping: number } } = t.motion[how];
  const still = t.reducedMotion && !how.startsWith('effect');
  if (m.spring && !timed && !still) return Animated.spring(value, { toValue, stiffness: m.spring.stiffness, damping: 2 * m.spring.damping * Math.sqrt(m.spring.stiffness), mass: 1, delay, useNativeDriver: !layout, ...(velocity === undefined ? {} : { velocity }) });
  return Animated.timing(value, { toValue, duration: still ? 0 : m.ms, delay: still ? 0 : delay, easing: Easing.bezier(...m.curve), useNativeDriver: !layout });
}

/** A value that follows a number, by a motion token. */
export function useFollow(to: number, how: How = 'effectFast', { from = to, delay = 0, layout = false, held = false }: { from?: number; delay?: number; layout?: boolean; /** Under a finger it keeps up, with no movement of its own. */ held?: boolean } = {}) {
  const t = useTokens();
  const still = held || (t.reducedMotion && !how.startsWith('effect'));
  const at = useRef<Animated.Value>(undefined);
  at.current ??= new Animated.Value(still ? to : from);
  const value = at.current;
  const now = useRef(t);
  now.current = t;
  useEffect(() => {
    if (still) { value.setValue(to); return; }
    const move = animate(value, to, now.current, how, { delay, layout });
    move.start();
    return () => move.stop();
  }, [value, to, how, delay, layout, still]);
  return value;
}

/** Pressable that gives under the finger and springs back. Use it for anything with a shape. still only fades, for parts joined to others. */
export function Press({ ref, style, still = false, by, onPressIn, onPressOut, ...rest }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>); still?: boolean; by?: number; ref?: Ref<ComponentRef<typeof View>> | undefined }) {
  const t = useTokens();
  const [pressed, setPressed] = useState(false);
  const down = useFollow(pressed ? 1 : 0, 'touch');
  const scale = still || t.reducedMotion ? 1 : by ?? t.motion.pressScale;
  return (
    <AnimatedPressable
      ref={ref as never}
      {...rest}
      onPressIn={(e) => { setPressed(true); onPressIn?.(e); }}
      onPressOut={(e) => { setPressed(false); onPressOut?.(e); }}
      style={[typeof style === 'function' ? style({ pressed }) : style, { ...(pressed ? { opacity: 0.85 } : {}), transform: [{ scale: down.interpolate({ inputRange: [0, 1], outputRange: [1, scale] }) }] }] as never}
    />
  );
}

/** Something that has just come: pop grows from the middle, rise comes up into place. index holds back later items in a list by a moment. still is for what was there from the start. */
export function Enter({ as = 'rise', index = 0, still = false, style, children }: { as?: 'pop' | 'rise'; index?: number; still?: boolean; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const t = useTokens();
  const at = useFollow(1, t.reducedMotion ? 'effect' : as === 'pop' ? 'touch' : 'enterSmall', { from: still ? 1 : 0, delay: Math.min(index, 8) * t.motion.step });
  const opacity = at.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' });
  const transform = t.reducedMotion ? [] : as === 'pop' ? [{ scale: at.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] : [{ translateY: at.interpolate({ inputRange: [0, 1], outputRange: [t.space.related, 0] }) }];
  return <Animated.View style={[style, { opacity, transform }]}>{children}</Animated.View>;
}

/** Call it just before a change that adds, removes or resizes something. What is on screen then moves to its new place. */
export function ease(t: Tokens) {
  if (t.reducedMotion) return;
  const { easeInEaseOut, easeOut } = LayoutAnimation.Types;
  const { opacity } = LayoutAnimation.Properties;
  LayoutAnimation.configureNext({ duration: t.motion.moveFast.ms, create: { type: easeInEaseOut, property: opacity, duration: t.motion.effect.ms, delay: t.motion.effectFast.ms }, update: { type: easeOut }, delete: { type: easeInEaseOut, property: opacity, duration: t.motion.effectFast.ms } });
}

/** A short shake of the head, for an answer that was wrong. Always say why in words as well. */
export function useShake(): [Animated.Value, () => void] {
  const t = useTokens();
  const x = useRef(new Animated.Value(0)).current;
  const shake = () => {
    if (t.reducedMotion) return;
    Animated.sequence([-1, 1, -0.6, 0.6, -0.2, 0].map((n) => Animated.timing(x, { toValue: n * t.space.tight, duration: t.motion.step * 1.5, useNativeDriver: true }))).start();
  };
  return [x, shake];
}

/** A step deeper, or back: it slides a little and fades. from is 1, the right, on the way on, and -1 on the way back. 0 is there from the start. */
export function Slide({ from, children }: { from: -1 | 0 | 1; children: ReactNode }) {
  const t = useTokens();
  const at = useFollow(1, t.reducedMotion ? 'effect' : 'enter', { from: from ? 0 : 1 });
  return <Animated.View style={{ opacity: at, transform: t.reducedMotion ? [] : [{ translateX: at.interpolate({ inputRange: [0, 1], outputRange: [from * t.space.section, 0] }) }] }}>{children}</Animated.View>;
}

function Passing({ to, from, wide, fade, children }: { to: number; from: number; wide: number; fade: boolean; children: ReactNode }) {
  const at = useFollow(to, 'move', { from });
  const seen = useFollow(1, 'effect', { from: fade ? 0 : 1 });
  const gone = to !== 0;
  return (
    <Animated.View
      {...(gone ? { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants', pointerEvents: 'none' } as const : {})}
      style={[gone && { position: 'absolute', top: 0, left: 0, right: 0 }, { opacity: seen, transform: [{ translateX: at.interpolate({ inputRange: [-1, 1], outputRange: [-wide, wide] }) }] }]}
    >{children}</Animated.View>
  );
}
/**
 * Things of the same rank, such as tabs, weeks and months. As id changes, the next one pushes the last one out as one strip, and neither fades.
 * way is 1 for the next and -1 for the one before. 0 only fades, for something that has no side.
 */
export function Beside({ id, way, children }: { id: string; way: -1 | 0 | 1; children: ReactNode }) {
  const t = useTokens();
  const [wide, setWide] = useState(0);
  const [first] = useState(id);
  const [now, setNow] = useState(id);
  const [old, setOld] = useState<{ id: string; way: number; children: ReactNode }>();
  const last = useRef(children);
  if (now !== id) { setNow(id); setOld(way && wide && !t.reducedMotion ? { id: now, way, children: last.current } : undefined); }
  useEffect(() => { last.current = children; });
  useEffect(() => { if (!old) return; const timer = setTimeout(() => setOld(undefined), t.motion.move.ms); return () => clearTimeout(timer); }, [old, t.motion]);
  const moves = id !== first || now !== first;
  return (
    <View onLayout={(e) => setWide(e.nativeEvent.layout.width)} style={{ overflow: 'hidden' }}>
      {old && old.id !== id ? <Passing key={old.id} to={-old.way} from={0} wide={wide} fade={false}>{old.children}</Passing> : null}
      <Passing key={id} to={0} from={moves && !t.reducedMotion ? way : 0} wide={wide} fade={moves && (t.reducedMotion || !way)}>{children}</Passing>
    </View>
  );
}

/** Has a screen reader say something when it changes, a moment after people stop. */
export function useSay(words: string, after = 0) {
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!words) return;
    const timer = setTimeout(() => AccessibilityInfo.announceForAccessibility(words), after);
    return () => clearTimeout(timer);
  }, [words, after]);
}

/** False at first, and true from the first time value changes. Things that are there from the start should not perform. */
export function useMoved(value: unknown): boolean {
  const [first] = useState(value);
  const moved = useRef(false);
  if (value !== first) moved.current = true;
  return moved.current;
}
