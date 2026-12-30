import { useId } from 'react';
import { Animated, Text as NativeText, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Line, Path, Rect } from 'react-native-svg';
import type { Hue } from '../shared/chart-base';
import { hueColor, Key, usePoint, useShape, useWide, Word } from '../shared/chart.native';
import { Press, useFollow, useSay } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { Rewrite } from '../shared/rewrite.native';
import { useAway } from '../shared/story.native';
import { useTween } from '../shared/tween';
import { between, figureAt, sayOf, type useJourney } from './journey';
import { drawingOf, fillOf, high, rangeOf, roomFor, type LineChartProps, type Stops as Places } from './line-chart.props';

function Picture({ on, children }: { on: boolean; children: Places[number]['picture'] }) {
  const seen = useFollow(on ? 1 : 0, 'effect');
  return <Animated.View pointerEvents={on ? 'auto' : 'none'} accessibilityElementsHidden={!on} importantForAccessibility={on ? 'auto' : 'no-hide-descendants'} aria-hidden={!on} style={{ width: '100%', marginRight: '-100%', opacity: seen }}>{children}</Animated.View>;
}
/** The line with places to stop at. It is dark up to the mark, and pale after it. */
export function Stops(props: LineChartProps & { stops: Places; show: (n: number) => string; way: ReturnType<typeof useJourney> }) {
  const { label, at, lines, show, filled, target, estimateFrom, stops, way } = props;
  const t = useTokens();
  useAway(way.story);
  const { wide, onLayout } = useWide();
  const type = t.fontScale;
  const clip = `stops${useId().replace(/\W/g, '')}`;
  const n = at.length, to = n - 1;
  const scale = rangeOf({ lines, ...(filled ? { filled } : {}), ...(target ? { target } : {}) }, 0, to);
  const [low = 0, top = 1, ...values] = useShape([scale.low, scale.high, ...lines.flatMap((l) => l.values.map((v) => v ?? NaN))]);
  const shown = lines.map((_, i) => values.slice(i * n, (i + 1) * n).map((v) => (Number.isFinite(v) ? v : null)));
  const room = roomFor(wide, type, scale, show, lines);
  const d = drawingOf({ wide, type, from: 0, to, at, lines, shown, low, high: top, room, estimateFrom });
  const [p = 0] = useTween([way.to], () => (way.held !== undefined || t.reducedMotion ? { ms: 0, curve: [0, 0, 1, 1] } : t.motion.move));
  const now = stops[way.chosen];
  useSay(way.held === undefined && now ? sayOf(now, props, show) : '');
  // A finger points at a moment on the line. A screen reader steps through the stops.
  const point = usePoint({ count: n, at: way.held === undefined ? undefined : Math.round(way.held), onAt: (i) => { if (i === undefined) way.letGo(); else way.hold(i); }, label, name: () => '', find: (x) => Math.max(0, Math.min(to, Math.round(((x - room.left) / d.across) * to))) });
  const x = d.x(p), stroke = { fill: 'none', strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
  const drawn = (done: boolean) => lines.map((l, i) => {
    const color = hueColor(t, (i + 1) as Hue);
    return <G key={l.name}>{done && filled && lines.length === 1 ? <Path d={fillOf(shown[i]!, d, 0, to)} fill={color} fillOpacity={0.1} /> : null}<Path {...stroke} d={d.paths[i]!.known} stroke={color} />{d.paths[i]!.guess ? <Path {...stroke} d={d.paths[i]!.guess} stroke={color} strokeDasharray="2 5" /> : null}</G>;
  });
  return <>
    {lines.length > 1 ? <Key as="line" items={lines.map((l, i) => ({ name: l.name, hue: (i + 1) as Hue }))} /> : null}
    <View {...point} accessibilityValue={{ text: now ? sayOf(now, props, show) : '' }} onAccessibilityAction={(e) => way.go(way.chosen + (e.nativeEvent.actionName === 'increment' ? 1 : -1))} onLayout={onLayout} style={{ height: high }}>
      <View pointerEvents="none" style={{ direction: 'ltr' }}>
        <Svg width={wide} height={high} style={{ overflow: 'visible' }}>
          <Defs><ClipPath id={clip}><Rect x={room.left - 2} y={-4} width={Math.max(0, x - room.left + 2)} height={high} /></ClipPath></Defs>
          {scale.ticks.map((v) => { const y = d.y(v); return y < room.top - 1 || y > d.floor + 1 ? null : <G key={v}><Line x1={room.left} x2={wide - room.right} y1={y} y2={y} stroke={t.color.line} strokeWidth={t.border.divider} /><Word x={room.left - 8} y={y + 4 * type} end="end">{show(v)}</Word></G>; })}
          {d.moments.map((m) => <Word key={m.i} x={m.x} y={high - 4} end={m.i === to && !room.named ? 'end' : 'middle'}>{m.word}</Word>)}
          <G opacity={0.25}>{drawn(false)}</G>
          <G clipPath={`url(#${clip})`}>{drawn(true)}</G>
          {target ? <><Line x1={room.left} x2={wide - room.right} y1={d.y(target.value)} y2={d.y(target.value)} stroke={t.color.inkMuted} strokeWidth={1.5} strokeDasharray="6 4" /><Word strong x={room.left + 4} y={d.y(target.value) - 7}>{`${target.name}, ${show(target.value)}`}</Word></> : null}
          {room.named ? lines.map((l, i) => <Word key={l.name} strong x={wide - room.right + 10} y={d.names[i]! + 4 * type}>{l.name}</Word>) : null}
          {lines.flatMap((l, i) => stops.map((s, k) => { const v = shown[i]![s.at] ?? null; return v === null ? null : <Circle key={`${l.name} ${k}`} cx={d.x(s.at)} cy={d.y(v)} r={4} fill={t.color.surface} stroke={hueColor(t, (i + 1) as Hue)} strokeWidth={2} />; }))}
          <Line x1={x} x2={x} y1={room.top} y2={d.floor} stroke={t.color.inkMuted} strokeDasharray="2 4" />
          {lines.map((l, i) => { const v = between(shown[i]!, p); return v === null ? null : <Circle key={l.name} cx={x} cy={d.y(v)} r={7} fill={hueColor(t, (i + 1) as Hue)} stroke={t.color.surface} strokeWidth={2} />; })}
        </Svg>
      </View>
    </View>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space.related }}>
      {stops.map((s, i) => { const on = i === way.chosen; return <Press key={i} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => way.go(i)} style={{ minHeight: t.size.controlSm, justifyContent: 'center', paddingVertical: t.space.pair, paddingHorizontal: t.space.group, borderWidth: t.border.control, borderColor: on ? t.color.action : t.color.controlLine, borderRadius: t.radius.button, backgroundColor: on ? t.color.action : t.color.surface }}><NativeText style={[t.text.button, { color: on ? t.color.onAction : t.color.ink }]}>{s.title}</NativeText></Press>; })}
    </View>
    {now ? <View style={{ gap: t.space.related }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: t.space.group }}>
        <NativeText style={[t.text.strong, { flexShrink: 1, color: t.color.ink }]}>{now.title}</NativeText>
        <NativeText style={[t.text.strong, { color: t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{figureAt(props, way.held === undefined ? now.at : Math.round(way.held), show)}</NativeText>
      </View>
      {stops.some((s) => s.text) ? <View style={{ flexDirection: 'row', alignItems: 'flex-start', overflow: 'hidden' }}>
        {stops.map((s, i) => <NativeText key={i} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[t.text.body, { width: '100%', marginRight: '-100%', opacity: 0 }]}>{s.text ?? ''}</NativeText>)}
        <View style={{ width: '100%' }}><Rewrite text={now.text ?? ''} /></View>
      </View> : null}
      {stops.some((s) => s.picture) ? <View style={{ flexDirection: 'row', alignItems: 'flex-start', overflow: 'hidden' }}>{stops.map((s, i) => <Picture key={i} on={i === way.chosen}>{s.picture}</Picture>)}</View> : null}
    </View> : null}
  </>;
}
