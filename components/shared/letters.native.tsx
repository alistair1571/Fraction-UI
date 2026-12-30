import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, LayoutAnimation, Text as NativeText, View, type TextStyle } from 'react-native';
import { pairsOf, rolls, useTrail, wayOf } from './same-letters';
import { animate, useFollow } from './motion.native';
import { useTokens } from './provider.native';
import type { Tokens } from './theme.native';

interface Change { id: number; from: string; to: string; way: 1 | -1 }
/** What the words were and what they are now, for as long as it takes to move from one to the other. */
function useChange(words: string | undefined, ms: number): Change | undefined {
  const [now, setNow] = useState<{ words: string | undefined; change?: Change; id: number }>({ words, id: 0 });
  const step = useTrail();
  if (now.words !== words) {
    // Changing faster than it can be read: straight to the last one.
    const move = now.words && words && !now.change;
    setNow({ words, id: now.id + 1, ...(move ? { change: { id: now.id, from: now.words!, to: words, way: step(now.words!, words) } } : {}) });
  }
  const id = now.change?.id;
  useEffect(() => {
    if (id === undefined) return;
    const timer = setTimeout(() => setNow(({ words: w, id: n }) => ({ words: w, id: n })), ms);
    return () => clearTimeout(timer);
  }, [id, ms]);
  return now.words === words ? now.change : undefined;
}
const unheard = { accessible: false, 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants', pointerEvents: 'none' } as const;
const over = { position: 'absolute', top: 0, left: 0, right: 0 } as const;

/** One letter on its way: it slides over, comes in, or leaves. */
function Letter({ go, by, from, leaves, delay = 0, style, children, onPlace }: { go: boolean; by?: number; from?: number; leaves?: number; delay?: number; style: TextStyle; children: string; onPlace: (x: number) => void }) {
  const t = useTokens();
  const at = useFollow(go ? 1 : 0, leaves === undefined ? 'moveFast' : 'effectFast', { from: 0, delay: go ? delay : 0 });
  const move = by !== undefined ? { opacity: go ? 1 : 0, transform: [{ translateX: at.interpolate({ inputRange: [0, 1], outputRange: [by, 0] }) }] }
    : leaves !== undefined ? { opacity: at.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }), transform: [{ translateY: at.interpolate({ inputRange: [0, 1], outputRange: [0, leaves] }) }] }
    : { opacity: at, transform: [{ translateY: at.interpolate({ inputRange: [0, 1], outputRange: [from ?? t.space.group, 0] }) }] };
  return <Animated.Text onLayout={(e) => onPlace(e.nativeEvent.layout.x)} style={[style, move]}>{children}</Animated.Text>;
}
function Rolling({ change: { from, to, way: back }, style, justify }: { change: Change; style: TextStyle; justify: 'flex-start' | 'center' | 'flex-end' }) {
  const a = [...from], b = [...to];
  const way = wayOf(from, to, back);
  const pairs = pairsOf(from, to);
  const places = useRef({ a: [] as number[], b: [] as number[] }).current;
  const [go, setGo] = useState(false);
  const place = (row: number[], i: number) => (x: number) => { row[i] = x; if (!go && places.a.filter((n) => n !== undefined).length === a.length && places.b.filter((n) => n !== undefined).length === b.length) setGo(true); };
  const tall = style.lineHeight ?? (style.fontSize ?? 16) * 1.5;
  const fresh = Math.max(1, pairs.filter((x) => x < 0).length);
  let nth = 0;
  const row = { ...over, flexDirection: 'row', justifyContent: justify } as const;
  return (
    <View {...unheard} style={{ ...over, bottom: 0 }}>
      <View style={row}>{a.map((c, i) => <Letter key={i} go={go} leaves={pairs.includes(i) ? 0 : -0.6 * way * tall} style={{ ...style, ...(go && pairs.includes(i) ? { color: 'transparent' } : {}) }} onPlace={place(places.a, i)}>{c}</Letter>)}</View>
      <View style={row}>{b.map((c, i) => { const old = pairs[i]!; return <Letter key={i} go={go} {...(old >= 0 ? { by: (places.a[old] ?? 0) - (places.b[i] ?? 0) } : { from: 0.7 * way * tall, delay: (100 * nth++) / fresh })} style={style} onPlace={place(places.b, i)}>{c}</Letter>; })}</View>
    </View>
  );
}

interface Line { text: string; x: number; y: number; height: number }
function Rising({ delay, by, height, children }: { delay: number; by: number; height: number; children: ReactNode }) {
  const at = useFollow(1, 'moveFast', { from: 0, delay });
  return <Animated.View style={{ height, transform: [{ translateY: at.interpolate({ inputRange: [0, 1], outputRange: [by, 0] }) }] }}>{children}</Animated.View>;
}
function Leaving({ style, children }: { style: TextStyle; children: string }) {
  const at = useFollow(0, 'effectFast', { from: 1 });
  return <Animated.Text style={[style, over, { opacity: at }]}>{children}</Animated.Text>;
}
function Fading({ children }: { children: ReactNode }) {
  const at = useFollow(1, 'effect', { from: 0 });
  return <Animated.View style={{ opacity: at, flexShrink: 1 }}>{children}</Animated.View>;
}

/** Words that move as they change. The real ones are there all along, for a screen reader and for the layout. */
export function Changing({ words, how, any, style, children }: { words: string | undefined; how: 'roll' | 'lines'; any?: boolean | undefined; style: TextStyle; /** The real words. Pass on what it is given. */ children: (more: { style: TextStyle; onTextLayout?: (e: { nativeEvent: { lines: Line[] } }) => void }) => ReactNode }) {
  const t = useTokens();
  const change = useChange(words, t.motion.moveFast.ms + 250);
  const [lines, setLines] = useState<{ id: number; lines: Line[] }>();
  const rollsNow = change && how === 'roll' && (any || rolls(change.from, change.to));
  const moves = change && !t.reducedMotion && (how === 'lines' || rollsNow);
  const now = moves && lines?.id === change.id ? lines.lines : undefined;
  const justify = style.textAlign === 'center' ? 'center' : style.textAlign === 'right' ? 'flex-end' : 'flex-start';
  const real = children({ style: moves ? { ...style, color: 'transparent' } : style, ...(how === 'lines' ? { onTextLayout: (e) => { if (change) setLines({ id: change.id, lines: e.nativeEvent.lines }); } } : {}) });
  return (
    <View style={{ flexShrink: 1 }}>
      {change && t.reducedMotion && (how === 'lines' || rollsNow) ? <Fading key={change.id}>{real}</Fading> : real}
      {moves && how === 'roll' ? <Rolling key={change.id} change={change} style={style} justify={justify} /> : null}
      {moves && how === 'lines' ? (
        <View {...unheard} style={{ ...over, bottom: 0 }}>
          <Leaving key={change.id} style={style}>{change.from}</Leaving>
          {now?.map((line, i) => (
            <View key={`${change.id}-${i}`} style={{ position: 'absolute', top: line.y, left: 0, right: 0, height: line.height, overflow: 'hidden' }}>
              <Rising delay={100 + t.motion.step * (change.way > 0 ? i : now.length - 1 - i)} by={change.way * line.height * 1.05} height={line.height}><NativeText numberOfLines={1} style={style}>{line.text.trimEnd()}</NativeText></Rising>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** Whatever changes size in this draw moves to its new size. It adds and removes nothing by itself. */
const resize = (t: Tokens) => LayoutAnimation.configureNext({ duration: t.motion.moveFast.ms, update: { type: LayoutAnimation.Types.easeOut } });

/** The next words on a button. The old ones leave, the next follow them in, and the edge moves to fit. */
export function NextWords({ label, style }: { label: string; style: TextStyle }) {
  const t = useTokens();
  const change = useChange(label, t.motion.moveFast.ms + 90);
  const asked = useRef<number>(undefined);
  if (change && asked.current !== change.id) { asked.current = change.id; if (!t.reducedMotion) resize(t); }
  const at = useRef(new Animated.Value(1)).current;
  const gone = useRef(new Animated.Value(1)).current;
  const id = change?.id;
  useEffect(() => {
    if (id === undefined) { at.setValue(1); return; }
    at.setValue(0);
    gone.setValue(0);
    // Out of the way before the next arrives, so the two are never read as one.
    const run = Animated.parallel([animate(gone, 1, t, 'effectFast'), animate(at, 1, t, t.reducedMotion ? 'effect' : 'moveFast', { delay: t.reducedMotion ? 0 : 90 })]);
    run.start();
    return () => run.stop();
    // Only another change of words starts it again.
  }, [id]);
  const tall = style.lineHeight ?? 20;
  const way = change?.way ?? 1;
  const slide = (value: Animated.Value, from: number, to: number) => (t.reducedMotion ? [] : [{ translateY: value.interpolate({ inputRange: [0, 1], outputRange: [from, to] }) }]);
  return (
    <View style={{ flexShrink: 1, justifyContent: 'center' }}>
      <Animated.Text style={[style, { opacity: change ? at : style.opacity ?? 1, transform: change ? slide(at, tall * way, 0) : [] }]}>{label}</Animated.Text>
      {change && !t.reducedMotion ? <Animated.Text {...unheard} numberOfLines={1} style={[style, { position: 'absolute', alignSelf: 'center', opacity: gone.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }), transform: slide(gone, 0, -tall * way) }]}>{change.from}</Animated.Text> : null}
    </View>
  );
}
