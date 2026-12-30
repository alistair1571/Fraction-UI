import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Line, Path, Rect } from 'react-native-svg';
import { notKnown, plain, type Hue, type Scale } from '../shared/chart-base';
import { ChartBox, hueColor, Key, Tip, TipRow, usePoint, useShape, useWide, Word } from '../shared/chart.native';
import { SegmentedControl } from '../segmented-control/segmented-control.native';
import { useFollow, useSay } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { Play } from '../shared/story.native';
import { sinceOf, useBend, useSpan } from './bend';
import { useJourney } from './journey';
import { bentOf, brushHigh, dragged, drawingOf, fillOf, guessed, high, nameOf, rangeOf, roomFor, smallPath, type LineChartProps } from './line-chart.props';
import { Stops } from './stops.native';

function Dot({ x, y, on, hue }: { x: number; y: number; on: boolean; hue: Hue }) {
  const t = useTokens();
  const side = 5 * t.space.pair;
  const left = useFollow(x - side / 2, 'moveFast'), top = useFollow(y - side / 2, 'moveFast'), seen = useFollow(on ? 1 : 0);
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: side, height: side, borderRadius: side, borderWidth: t.border.focus, borderColor: t.color.surface, backgroundColor: hueColor(t, hue), opacity: seen, transform: [{ translateX: left }, { translateY: top }] }} />;
}

function Lines(props: LineChartProps & { show: (n: number) => string }) {
  const { label, at, lines, show, filled, target, estimateFrom, picked } = props;
  const t = useTokens();
  const { wide, onLayout } = useWide();
  const type = t.fontScale;
  const clip = `lines${useId().replace(/\W/g, '')}`;
  const [off, setOff] = useState<string[]>([]);
  const [on, setOn] = useState<number>();
  const n = at.length;
  const from = picked ? Math.max(0, picked[0]) : 0, to = picked ? Math.min(n - 1, picked[1]) : n - 1;
  const left = lines.map((l, i) => ({ ...l, hue: (i + 1) as Hue })).filter((l) => !off.includes(l.name));
  const scale = rangeOf({ lines: left, ...(filled ? { filled } : {}), ...(target ? { target } : {}) }, from, to);
  const how = props.spans ? 'moveSlow' : 'move';
  const [low = 0, top = 1] = useShape([scale.low, scale.high], how);
  const values = useShape(lines.flatMap((l) => l.values.map((v) => v ?? NaN)), how);
  const bend = useBend(n, lines.map((l) => l.values), (to) => useShape(to, how));
  const since = sinceOf(props);
  const shown = left.map((l) => { const k = (l.hue - 1) * n; return values.slice(k, k + n).map((v) => (Number.isFinite(v) ? v : null)); });
  const room = roomFor(wide, type, scale, show, lines);
  const d = drawingOf({ wide, type, from, to, at, lines: left, shown, low, high: top, room, estimateFrom });
  const here = on !== undefined && on >= from && on <= to ? on : undefined;
  const last = useRef(to);
  if (here !== undefined) last.current = here;
  const spot = Math.min(last.current, n - 1);
  const point = usePoint({ count: to - from + 1, at: here === undefined ? undefined : here - from, onAt: (i) => setOn(i === undefined ? undefined : i + from), label, name: (i) => nameOf(i + from, { at, lines: left, ...(estimateFrom === undefined ? {} : { estimateFrom }) }, show), find: (x) => Math.max(0, Math.min(to - from, Math.round(((x - room.left) / d.across) * (to - from)))) });
  const cross = useFollow(d.x(spot), 'moveFast'), seen = useFollow(here === undefined ? 0 : 1);
  const toggle = (i: number) => setOff((was) => { const name = lines[i]!.name; return was.includes(name) ? was.filter((x) => x !== name) : was.length < lines.length - 1 ? [...was, name] : was; });
  const stroke = { fill: 'none', strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
  return <>
    {lines.length > 1 ? <Key as="line" items={lines.map((l, i) => ({ name: l.name, hue: (i + 1) as Hue, off: off.includes(l.name) }))} onToggle={toggle} /> : null}
    <View {...point} onLayout={onLayout} style={{ height: high }}>
      <View pointerEvents="none" style={{ direction: 'ltr' }}>
        <Svg width={wide} height={high} style={{ overflow: 'visible' }}>
          <Defs><ClipPath id={clip}><Rect x={room.left - 2} y={-4} width={d.across + 4} height={high} /></ClipPath></Defs>
          {scale.ticks.map((v) => { const y = d.y(v); return y < room.top - 1 || y > d.floor + 1 ? null : <G key={v}><Line x1={room.left} x2={wide - room.right} y1={y} y2={y} stroke={t.color.line} strokeWidth={t.border.divider} /><Word x={room.left - 8} y={y + 4 * type} end="end">{show(v)}</Word></G>; })}
          {d.moments.map((m) => <Word key={m.i} x={m.x} y={high - 4} end={m.i === to && !room.named ? 'end' : 'middle'}>{m.word}</Word>)}
          {since ? <Word x={room.left + 4} y={room.top + 12 * type}>{since}</Word> : null}
          <G clipPath={`url(#${clip})`}>
            {left.map((l, i) => (
              <G key={l.name}>
                {filled && lines.length === 1 ? <Path d={bend ? `${bentOf(bend[l.hue - 1]!, d, room.left)}V${d.base}H${room.left}Z` : fillOf(shown[i]!, d, from, to)} fill={hueColor(t, l.hue)} fillOpacity={0.1} /> : null}
                <Path {...stroke} d={bend ? bentOf(bend[l.hue - 1]!, d, room.left) : d.paths[i]!.known} stroke={hueColor(t, l.hue)} />
                {!bend && d.paths[i]!.guess ? <Path {...stroke} d={d.paths[i]!.guess} stroke={hueColor(t, l.hue)} strokeDasharray="2 5" /> : null}
              </G>
            ))}
          </G>
          {target ? <><Line x1={room.left} x2={wide - room.right} y1={d.y(target.value)} y2={d.y(target.value)} stroke={t.color.inkMuted} strokeWidth={1.5} strokeDasharray="6 4" /><Word strong x={room.left + 4} y={d.y(target.value) - 7}>{`${target.name}, ${show(target.value)}`}</Word></> : null}
          {room.named ? left.map((l, i) => <Word key={l.name} strong x={wide - room.right + 10} y={d.names[i]! + 4 * type}>{l.name}</Word>) : null}
        </Svg>
      </View>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: t.border.divider, height: d.floor, backgroundColor: t.color.inkMuted, opacity: seen, transform: [{ translateX: cross }] }} />
      {left.map((l) => { const v = l.values[spot] ?? null; return <Dot key={l.name} x={d.x(spot)} y={d.y(v ?? low)} on={here !== undefined && v !== null} hue={l.hue} />; })}
      <Tip x={d.x(spot)} y={0} on={here !== undefined} wide={wide}>
        <TipRow name={`${at[spot]}${guessed(spot, estimateFrom) ? ', estimate' : ''}`} />
        {left.map((l) => <TipRow key={l.name} as="line" {...(lines.length > 1 ? { hue: l.hue, name: l.name } : {})} shown={l.values[spot] === null || l.values[spot] === undefined ? notKnown : show(l.values[spot])} />)}
      </Tip>
    </View>
  </>;
}

function Brush({ at, lines, picked, onPick }: { at: string[]; lines: LineChartProps['lines']; picked: [number, number]; onPick: ((p: [number, number]) => void) | undefined }) {
  const t = useTokens();
  const { wide: all, onLayout } = useWide();
  const wide = all - 2 * t.space.related;
  const last = at.length - 1;
  const now: [number, number] = [Math.max(0, picked[0]), Math.min(last, picked[1])];
  const set = (next: [number, number]) => { if (next[0] !== now[0] || next[1] !== now[1]) onPick?.(next); };
  const latest = useRef({ now, set, wide, last });
  latest.current = { now, set, wide, last };
  const reach = t.target / 2;
  const pan = useMemo(() => {
    let start: [number, number] = [0, 0], which: 'from' | 'to' | 'both' = 'both';
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        const { now: [a, z], wide: w, last: n } = latest.current;
        const x = e.nativeEvent.locationX, toA = Math.abs(x - (a / n) * w), toZ = Math.abs(x - (z / n) * w);
        start = [a, z];
        // The nearer end, when a finger is on it. Otherwise the whole frame.
        which = Math.min(toA, toZ) > Math.min(reach, ((z - a) / n) * w * 0.35) ? 'both' : toA < toZ ? 'from' : 'to';
      },
      onPanResponderMove: (_, g) => latest.current.set(dragged(start, which, Math.round((g.dx / latest.current.wide) * latest.current.last), latest.current.last)),
    });
  }, [reach]);
  const step = Math.max(1, Math.round(last / 52));
  const handle = (which: 'from' | 'to', i: 0 | 1) => (
    <View accessible accessibilityRole="adjustable" accessibilityLabel={which === 'from' ? 'First shown' : 'Last shown'} accessibilityValue={{ min: 0, max: last, now: now[i], text: at[now[i]] ?? '' }} accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={(e) => set(dragged(now, which, e.nativeEvent.actionName === 'increment' ? step : -step, last))}
      style={{ position: 'absolute', [which === 'from' ? 'left' : 'right']: -2 * t.space.pair, top: '28%', bottom: '28%', width: 4 * t.space.pair, alignItems: 'center' }}>
      <View style={{ flex: 1, width: 2 * t.space.pair, borderRadius: t.space.pair, backgroundColor: t.color.ink }} />
    </View>
  );
  return (
    <View onLayout={onLayout} style={{ paddingHorizontal: t.space.related, direction: 'ltr' }}>
      <View {...pan.panHandlers} style={{ height: brushHigh }}>
        <View pointerEvents="none">
          <Svg width={wide} height={brushHigh} viewBox={`0 0 1000 ${brushHigh}`} preserveAspectRatio="none">{lines.map((l) => <Path key={l.name} d={smallPath(l.values)} fill="none" stroke={t.color.inkMuted} strokeWidth={1} vectorEffect="non-scaling-stroke" />)}</Svg>
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: (now[0] / last) * wide, width: ((now[1] - now[0]) / last) * wide, borderWidth: t.border.divider, borderColor: t.color.ink, borderRadius: t.radius.tag }}>
          <View style={{ flex: 1, backgroundColor: t.color.ink, opacity: 0.05 }} />
          {handle('from', 0)}{handle('to', 1)}
        </View>
      </View>
    </View>
  );
}

/** The scale stays where it was when a span has nothing in it. */
function Bare({ scale, show }: { scale: Scale | undefined; show: (n: number) => string }) {
  const t = useTokens();
  const { wide, onLayout } = useWide();
  const type = t.fontScale;
  const ticks = scale?.ticks ?? [0, 1, 2, 3], low = scale?.low ?? 0, top = scale?.high ?? 3;
  const room = roomFor(wide, type, { low, high: top, ticks }, scale ? show : () => '', []);
  const y = (v: number) => room.top + (1 - (v - low) / (top - low || 1)) * (high - room.top - room.bottom);
  return <View onLayout={onLayout} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: 0, right: 0, top: 0, direction: 'ltr' }}><Svg width={wide} height={high}>{ticks.map((v) => <G key={v}><Line x1={room.left} x2={wide - room.right} y1={y(v)} y2={y(v)} stroke={t.color.line} strokeWidth={t.border.divider} />{scale ? <Word x={room.left - 8} y={y(v) + 4 * type} end="end">{show(v)}</Word> : null}</G>)}</Svg></View>;
}

export function LineChart(props: LineChartProps) {
  const { label, summary, at, lines, show = plain, picked, onPick, stops = [], spans, span, loading, empty } = props;
  const way = useJourney(stops), stopping = stops.length > 0 && !picked;
  const none = at.length < 2 || !lines.some((l) => l.values.some((v) => v !== null));
  const { value, muted, choose } = useSpan(props);
  const choosing = !!spans && spans.length > 1 && !picked;
  const [said, setSaid] = useState('');
  const last = useRef(span);
  useEffect(() => { if (muted || last.current === span) return; last.current = span; setSaid(summary); }, [span, muted, summary]);
  useSay(said);
  const scale = useRef<Scale>(undefined);
  if (!none) scale.current = rangeOf({ lines, ...(props.filled ? { filled: true } : {}), ...(props.target ? { target: props.target } : {}) }, 0, at.length - 1);
  return (
    <ChartBox {...(choosing ? { control: <SegmentedControl label="How far back" size="sm" value={value} onChange={choose} options={spans.map((s) => ({ value: s.id, label: s.label }))} />, muted, bare: <Bare scale={scale.current} show={show} /> } : {})} {...(stopping ? { beside: <Play story={way.story} label={label} /> } : {})} label={label} summary={summary} none={none} high={high} {...(loading ? { loading } : {})} {...(empty === undefined ? {} : { empty })}
      figures={() => ({ heads: ['', ...lines.map((l) => l.name)], rows: at.map((a, i) => [guessed(i, props.estimateFrom) ? `${a}, estimate` : a, ...lines.map((l) => (l.values[i] === null || l.values[i] === undefined ? notKnown : show(l.values[i])))]) })}>
      {stopping ? <Stops {...props} stops={stops} show={show} way={way} /> : <Lines {...props} show={show} />}
      {picked ? <Brush at={at} lines={lines} picked={picked} onPick={onPick} /> : null}
    </ChartBox>
  );
}
