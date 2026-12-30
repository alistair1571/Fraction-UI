import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, PanResponder, Text as NativeText, View, type LayoutChangeEvent } from 'react-native';
import { Text as SvgText } from 'react-native-svg';
import { IconButton } from '../icon-button/icon-button.native';
import { nothing, type Hue } from './chart-base';
import { Press, useFollow } from './motion.native';
import { useTokens } from './provider.native';
import type { ColorName, Tokens } from './theme.native';
import { useTween } from './tween';

export const hueColor = (t: Tokens, hue: Hue) => t.color[(hue ? `data${hue}` : 'dataRest') as ColorName];
export const onHue = (t: Tokens, hue: Hue) => t.color[(hue ? `onData${hue}` : 'ink') as ColorName];
export interface Figures { heads: string[]; rows: string[][] }
interface BoxProps { label: string; summary: string; loading?: boolean; empty?: string; /** What stands before the way to its figures. */ beside?: ReactNode; /** Stands there with or without figures. */ control?: ReactNode; /** New figures are on their way, so the old ones step back. */ muted?: boolean; /** What stays of the drawing when there are no figures. */ bare?: ReactNode; none: boolean; high: number; figures: () => Figures; children: ReactNode }

/** The frame around every chart: its name, the way to its figures, and what is there when nothing can be drawn. */
export function ChartBox({ label, summary, loading, empty = nothing, none, high, figures, beside, control, muted = false, bare, children }: BoxProps) {
  const t = useTokens();
  const [table, setTable] = useState<boolean>();
  const seen = useFollow(muted ? 0.4 : 1);
  const roomy = t.width >= t.breakpoints.medium;
  const drawn = !loading && !none;
  const at = drawn && table ? figures() : undefined;
  const cell = (words: string, j: number, head: boolean) => <NativeText key={j} style={[head ? t.text.caption : t.text.small, { flex: 1, color: head ? t.color.inkMuted : t.color.ink, textAlign: j ? 'right' : 'left', fontVariant: ['tabular-nums'] }]}>{words}</NativeText>;
  return (
    <View style={{ gap: t.space.group }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.group, minHeight: t.size.controlSm }}>
        <NativeText accessibilityLabel={drawn ? `${label}. ${summary}` : label} style={[t.text.strong, { flex: 1, color: t.color.ink }]}>{label}</NativeText>
        {roomy ? control : null}
        {drawn && !table ? beside : null}
        {drawn ? <IconButton icon="table" size="sm" label="Show as a table" selected={!!table} onPress={() => setTable(!table)} /> : null}
      </View>
      {!roomy && control ? control : null}
      {loading ? <View accessible accessibilityRole="progressbar" accessibilityLabel={`Loading ${label}`} style={{ height: high, borderRadius: t.radius.tag, backgroundColor: t.color.sunken }} />
        : none ? <View style={{ minHeight: high }}>{bare}<View style={{ minHeight: high, alignItems: 'center', justifyContent: 'center', padding: t.space.group }}><NativeText style={[t.text.small, { color: t.color.inkMuted, textAlign: 'center' }]}>{empty}</NativeText></View></View>
        : (
          <Fade key={at ? 'table' : 'drawing'} still={table === undefined}>
            {at ? [at.heads, ...at.rows].map((r, i) => (
              <View key={i} accessible={i > 0} {...(i ? { accessibilityLabel: r.map((c, j) => (j && at.heads[j] ? `${at.heads[j]} ${c}` : c)).join(', ') } : {})} style={{ flexDirection: 'row', gap: t.space.group, paddingVertical: t.space.tight, borderColor: t.color.line, borderTopWidth: i ? t.border.divider : 0 }}>{r.map((c, j) => cell(c, j, !i))}</View>
            )) : <Animated.View accessibilityState={{ busy: muted }} style={{ gap: t.space.group, opacity: seen }}>{children}</Animated.View>}
          </Fade>
        )}
    </View>
  );
}
function Fade({ still, children }: { still: boolean; children: ReactNode }) {
  const seen = useFollow(1, 'effect', { from: still ? 1 : 0 });
  return <Animated.View style={{ opacity: seen }}>{children}</Animated.View>;
}
/** Until it has been laid out, a chart is taken to be as wide as the screen with the usual room at its sides. */
export function useWide(): { wide: number; onLayout: (e: LayoutChangeEvent) => void } {
  const t = useTokens();
  const [wide, setWide] = useState<number>();
  return { wide: wide ?? t.width - 2 * t.space.inset, onLayout: (e) => { const w = e.nativeEvent.layout.width; if (w) setWide(w); } };
}
/** Numbers that move with the token for things that move, or are there at once where people asked for less motion. */
export function useShape(to: number[], how: 'move' | 'moveFast' | 'moveSlow' = 'move'): number[] {
  const t = useTokens();
  return useTween(to, () => (t.reducedMotion ? { ms: 0, curve: [0, 0, 1, 1] } : t.motion[how]));
}

interface PointProps { count: number; at: number | undefined; onAt: (at: number | undefined) => void; label: string; name: (i: number) => string; /** Which figure is under a finger. */ find: (x: number, y: number) => number | undefined; start?: number; onPress?: ((i: number) => void) | undefined; /** In something that scrolls sideways only a tap points. */ tap?: boolean }
/** A finger that slides along reads the figures out, and a screen reader steps through them. A tap on one opens it. */
export function usePoint({ count, at, onAt, label, name, find, start = count - 1, onPress, tap = false }: PointProps) {
  const on = Math.min(at ?? start, count - 1);
  const now = useRef({ find, onAt, onPress, at });
  now.current = { find, onAt, onPress, at };
  const pan = useMemo(() => {
    let x = 0, y = 0;
    const go = (dx: number, dy: number) => { const i = now.current.find(x + dx, y + dy); if (i !== now.current.at) now.current.onAt(i); return i; };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => !tap && Math.abs(g.dx) > Math.abs(g.dy),
      // The page may still take over to scroll.
      onPanResponderTerminationRequest: (_, g) => tap || Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderGrant: (e) => { x = e.nativeEvent.locationX; y = e.nativeEvent.locationY; if (!tap) go(0, 0); },
      onPanResponderMove: (_, g) => { if (!tap) go(g.dx, g.dy); },
      onPanResponderRelease: (_, g) => { const still = Math.hypot(g.dx, g.dy) < 6; const i = tap ? (still ? go(0, 0) : undefined) : now.current.find(x, y); if (!tap) now.current.onAt(undefined); if (still && i !== undefined) now.current.onPress?.(i); },
      onPanResponderTerminate: () => now.current.onAt(undefined),
    });
  }, [tap]);
  return {
    ...pan.panHandlers,
    accessible: true,
    accessibilityRole: 'adjustable' as const,
    accessibilityLabel: label,
    accessibilityValue: { text: count ? name(on) : '' },
    accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }, ...(onPress ? [{ name: 'activate' }] : [])],
    onAccessibilityAction: (e: { nativeEvent: { actionName: string } }) => { const a = e.nativeEvent.actionName; if (a === 'activate') onPress?.(on); else onAt(Math.max(0, Math.min(count - 1, on + (a === 'increment' ? 1 : -1)))); },
  };
}

/** A small panel that glides beside what is pointed at, and stays inside the chart. */
export function Tip({ x, y, on, wide, children }: { x: number; y: number; on: boolean; wide: number; children: ReactNode }) {
  const t = useTokens();
  const [own, setOwn] = useState(0);
  const gap = t.space.group;
  const to = Math.max(0, x + gap + own > wide ? x - own - gap : x + gap);
  const seen = useFollow(on ? 1 : 0);
  // It comes where it is needed, and glides only from one place to the next.
  const was = useRef(on);
  const held = !was.current || !on;
  useEffect(() => { was.current = on; });
  const left = useFollow(to, 'moveFast', { held }), top = useFollow(y, 'moveFast', { held });
  return (
    <Animated.View pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" onLayout={(e) => setOwn(e.nativeEvent.layout.width)}
      style={{ position: 'absolute', zIndex: 3, left: 0, top: 0, maxWidth: wide, gap: t.space.pair, paddingVertical: t.space.related, paddingHorizontal: t.space.group, borderWidth: t.border.divider, borderColor: t.color.line, borderRadius: t.radius.button, backgroundColor: t.color.surface, ...(t.shadow.overlay === 'none' ? {} : { boxShadow: t.shadow.overlay }), opacity: seen, transform: [{ translateX: left }, { translateY: top }] }}>
      {children}
    </Animated.View>
  );
}
/** One line in the panel: a mark, an amount and a name. */
export function TipRow({ hue, as = 'block', shown, name }: { hue?: Hue | undefined; as?: 'block' | 'line'; shown?: string; name?: string }) {
  const t = useTokens();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight }}>
      {hue === undefined ? null : <Mark hue={hue} as={as} />}
      {shown === undefined ? null : <NativeText style={[t.text.strong, { color: t.color.ink, fontVariant: ['tabular-nums'] }]}>{shown}</NativeText>}
      {name === undefined ? null : <NativeText style={[t.text.caption, { flexShrink: 1, color: t.color.inkMuted }]}>{name}</NativeText>}
    </View>
  );
}
export function Mark({ hue, as = 'block', dash = false }: { hue: Hue; as?: 'block' | 'line'; dash?: boolean }) {
  const t = useTokens();
  if (dash) return <View style={{ width: t.space.inset, borderTopWidth: t.border.focus, borderStyle: 'dashed', borderColor: hueColor(t, hue) }} />;
  return <View style={{ width: as === 'line' ? t.space.group : t.space.related, height: as === 'line' ? t.space.pair : t.space.related, borderRadius: t.space.pair, backgroundColor: hueColor(t, hue) }} />;
}

export interface KeyItem { name: string; hue: Hue; shown?: string; off?: boolean; dash?: boolean }
/** The names of the colours. With onToggle a name puts its line away and brings it back. */
export function Key({ items, as = 'block', onToggle }: { items: KeyItem[]; as?: 'block' | 'line'; onToggle?: (i: number) => void }) {
  const t = useTokens();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: t.space.group, rowGap: t.space.pair }}>
      {items.map((x, i) => {
        const inside = <><View style={{ opacity: x.off ? 0.35 : 1 }}><Mark hue={x.hue} as={as} dash={!!x.dash} /></View><NativeText style={[t.text.caption, { color: t.color.inkMuted, ...(x.off ? { textDecorationLine: 'line-through' } : {}) }]}>{x.name}</NativeText>{x.shown === undefined ? null : <NativeText style={[t.text.micro, { color: t.color.ink, fontVariant: ['tabular-nums'] }]}>{x.shown}</NativeText>}</>;
        const style = { flexDirection: 'row', alignItems: 'center', gap: t.space.tight, minHeight: 2 * t.space.group } as const;
        return onToggle ? <Press key={x.name} accessibilityRole="switch" accessibilityLabel={x.name} accessibilityState={{ checked: !x.off }} hitSlop={t.space.related} onPress={() => onToggle(i)} style={style}>{inside}</Press> : <View key={x.name} accessible accessibilityLabel={[x.name, x.shown].filter(Boolean).join(', ')} style={style}>{inside}</View>;
      })}
    </View>
  );
}
/** Words in a drawing. */
export function Word({ x, y, end = 'start', strong, color, children }: { x: number; y: number; end?: 'start' | 'middle' | 'end'; strong?: boolean; color?: string; children: string }) {
  const t = useTokens();
  const { fontFamily, fontSize = 0 } = t.text.caption;
  return <SvgText x={x} y={y} textAnchor={end} fill={color ?? (strong ? t.color.ink : t.color.inkMuted)} fontSize={fontSize * t.fontScale} {...(fontFamily ? { fontFamily } : {})}>{children}</SvgText>;
}
