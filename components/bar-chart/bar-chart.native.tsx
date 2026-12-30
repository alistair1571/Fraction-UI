import { useRef, useState } from 'react';
import { Animated, Text as NativeText, View } from 'react-native';
import Svg, { G, Line, Path } from 'react-native-svg';
import { plain, type Hue } from '../shared/chart-base';
import { SegmentedControl } from '../segmented-control/segmented-control.native';
import { ChartBox, hueColor, Key, onHue, Tip, TipRow, usePoint, useShape, useWide, Word } from '../shared/chart.native';
import { ease, Press, useFollow } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { columnsOf, high, liesDown, nameOf, noneOf, rangeOf, switches, totalAt, ways, type BarChartProps } from './bar-chart.props';

type Drawn = BarChartProps & { show: (n: number) => string };
const hueOf = (j: number, i: number, mark: number | undefined): Hue => (mark !== undefined && mark !== i ? 0 : ((j + 1) as Hue));

function Columns(props: Drawn & { wide: number }) {
  const { label, at, bars, show, stacked = false, mark, target, onPress, amounts, wide } = props;
  const t = useTokens();
  const type = t.fontScale;
  const [on, setOn] = useState<number>();
  const scale = rangeOf(props);
  const [low = 0, top = 1, together = 0, ...values] = useShape([scale.low, scale.high, stacked ? 1 : 0, ...bars.flatMap((b) => at.map((_, i) => b.values[i] ?? 0))], props.onStacked ? 'moveSlow' : 'move');
  const d = columnsOf({ wide, type, at, sets: bars.length, values, low, high: top, scale, show, together, mark, all: amounts === 'all' });
  const point = usePoint({ count: at.length, at: on, onAt: setOn, label, name: (i) => nameOf(i, props, show), find: (x) => { const i = Math.floor((x - d.left) / d.slot); return i >= 0 && i < at.length ? i : undefined; }, onPress });
  const last = useRef(0);
  if (on !== undefined) last.current = on;
  const spot = Math.min(last.current, at.length - 1);
  return (
    <View {...point} style={{ height: high }}>
      <View pointerEvents="none" style={{ direction: 'ltr' }}>
        <Svg width={wide} height={high} style={{ overflow: 'visible' }}>
          {scale.ticks.map((v) => <G key={v}><Line x1={d.left} x2={wide} y1={d.y(v)} y2={d.y(v)} stroke={v ? t.color.line : t.color.inkMuted} strokeWidth={t.border.divider} /><Word x={d.left - 8} y={d.y(v) + 4 * type} end="end">{show(v)}</Word></G>)}
          {d.groups.map((g, i) => <G key={i}>{g.word ? <Word x={g.middle} y={high - 4} end="middle">{g.word}</Word> : null}<G opacity={on !== undefined && on !== i ? 0.35 : 1}>{g.bars.map((b, j) => <Path key={j} d={b.d} fill={hueColor(t, hueOf(j, i, mark))} />)}</G></G>)}
          {target ? <><Line x1={d.left} x2={wide} y1={d.y(target.value)} y2={d.y(target.value)} stroke={t.color.inkMuted} strokeWidth={1.5} strokeDasharray="6 4" /><Word strong x={d.left + 4} y={d.y(target.value) - 7}>{`${target.name}, ${show(target.value)}`}</Word></> : null}
          {on === undefined && d.said.map((i) => { const g = d.groups[i]!; return <Word key={i} strong x={d.saidAt(i)} y={g.total < 0 ? g.foot + 14 * type : g.tip - 6} end="middle">{show(g.total)}</Word>; })}
          {on === undefined ? d.every.map((e) => <Word key={e.key} strong {...(e.hue ? { color: onHue(t, e.hue as Hue) } : {})} x={e.x} y={e.y} end="middle">{e.words}</Word>) : null}
        </Svg>
      </View>
      <Tip x={d.groups[spot]!.middle + 4} y={0} on={on !== undefined} wide={wide}>
        <TipRow name={at[spot]!} />
        {bars.map((b, j) => <TipRow key={b.name} {...(bars.length > 1 ? { hue: hueOf(j, spot, mark), name: b.name } : {})} shown={show(b.values[spot] ?? 0)} />)}
        {stacked && bars.length > 1 ? <TipRow shown={show(totalAt(bars, spot))} name="in all" /> : null}
      </Tip>
    </View>
  );
}

function Lying({ from, size, color, shown, below }: { from: number; size: number; color: string; shown: string; below: boolean }) {
  const t = useTokens();
  const left = useFollow(from, 'move', { layout: true }), wide = useFollow(size, 'move', { layout: true });
  const thick = 10 * t.space.pair, round = t.radius.tag;
  const percent = { inputRange: [0, 100], outputRange: ['0%', '100%'], extrapolate: 'clamp' as const };
  return (
    <View style={{ minHeight: thick, flexDirection: 'row', alignItems: 'center' }}>
      <Animated.View style={{ width: left.interpolate(percent) }} />
      <Animated.View style={{ height: thick, width: wide.interpolate(percent), backgroundColor: color, borderTopLeftRadius: below ? round : 0, borderBottomLeftRadius: below ? round : 0, borderTopRightRadius: below ? 0 : round, borderBottomRightRadius: below ? 0 : round }} />
      <NativeText style={[t.text.strong, { marginLeft: t.space.related, color: t.color.ink, backgroundColor: t.color.surface, fontVariant: ['tabular-nums'] }]}>{shown}</NativeText>
    </View>
  );
}
function Part({ value, hue }: { value: number; hue: Hue }) {
  const t = useTokens();
  const grow = useFollow(value, 'move', { layout: true });
  return <Animated.View style={{ flexGrow: grow, flexBasis: 0, backgroundColor: hueColor(t, hue) }} />;
}
/** Lying down there is room for whole names, and every amount is written, so there is no scale. */
function Rows({ at, bars, show, stacked, mark, target, onPress, wide }: Drawn & { wide: number }) {
  const t = useTokens();
  const order = at.join('|');
  const was = useRef(order);
  if (was.current !== order) { was.current = order; ease(t); }
  const ends = stacked ? at.map((_, i) => totalAt(bars, i)) : bars.flatMap((b) => b.values);
  const low = Math.min(0, ...ends, target?.value ?? 0), top = Math.max(0, ...ends, target?.value ?? 0);
  const above = wide < 350 * t.fontScale;
  // Room at the end for the amount of the longest bar.
  const end = Math.max(...ends.map((v) => show(v).length)) * (t.text.strong.fontSize ?? 0) * 0.62 * t.fontScale + 2 * t.space.related;
  const tracks = wide - (above ? 0 : wide * 0.28 + t.space.group);
  const fits = Math.max(0, 1 - end / tracks);
  const part = (v: number) => (v / (top - low || 1)) * 100 * fits;
  const zero = part(-low);
  const name = { at, bars, ...(stacked ? { stacked } : {}) };
  return (
    <View style={{ gap: t.space.related, direction: 'ltr' }}>
      {at.map((word, i) => {
        const inside = <>
          <NativeText style={[t.text.small, { width: above ? '100%' : '28%', color: t.color.ink }]}>{word}</NativeText>
          <View style={{ flex: above ? undefined : 1, gap: t.space.pair }}>
            {stacked ? (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', gap: t.space.pair, height: 10 * t.space.pair, width: `${part(totalAt(bars, i))}%`, overflow: 'hidden', borderTopRightRadius: t.radius.tag, borderBottomRightRadius: t.radius.tag }}>{bars.map((b, j) => (b.values[i] ? <Part key={b.name} value={b.values[i]} hue={hueOf(j, i, mark)} /> : null))}</View>
                <NativeText style={[t.text.strong, { paddingLeft: t.space.related, color: t.color.ink, fontVariant: ['tabular-nums'] }]}>{show(totalAt(bars, i))}</NativeText>
              </View>
            ) : bars.map((b, j) => { const v = b.values[i] ?? 0; return <Lying key={b.name} from={zero + Math.min(0, part(v))} size={Math.abs(part(v))} color={hueColor(t, hueOf(j, i, mark))} shown={show(v)} below={v < 0} />; })}
            {target ? <View style={{ position: 'absolute', zIndex: -1, top: -t.space.tight, bottom: -t.space.tight, left: `${zero + part(target.value)}%`, borderLeftWidth: t.border.focus, borderStyle: 'dashed', borderColor: t.color.inkMuted }} /> : null}
          </View>
        </>;
        const one = { accessible: true, accessibilityLabel: nameOf(i, name, show), style: { flexDirection: above ? 'column' : 'row', alignItems: above ? 'stretch' : 'center', gap: above ? t.space.pair : t.space.group, ...(onPress ? { minHeight: t.target } : {}) } } as const;
        return onPress ? <Press key={word} still accessibilityRole="button" {...one} onPress={() => onPress(i)}>{inside}</Press> : <View key={word} {...one}>{inside}</View>;
      })}
      {target ? <NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>{`${target.name}, ${show(target.value)}`}</NativeText> : null}
    </View>
  );
}

function Bars(props: Drawn) {
  const { wide, onLayout } = useWide();
  return <>
    {props.bars.length > 1 ? <Key items={props.bars.map((b, j) => ({ name: b.name, hue: (j + 1) as Hue }))} /> : null}
    <View onLayout={onLayout}>{liesDown(props, wide) ? <Rows {...props} wide={wide} /> : <Columns {...props} wide={wide} />}</View>
  </>;
}

/** The names and the line at zero stay when nothing has come in yet. */
function Bare({ at }: { at: string[] }) {
  const t = useTokens();
  const { wide, onLayout } = useWide();
  const d = columnsOf({ wide, type: t.fontScale, at, sets: 1, values: [], low: 0, high: 1, scale: { low: 0, high: 1, ticks: [0] }, show: () => '', together: 0, mark: undefined });
  return <View onLayout={onLayout} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: 0, right: 0, top: 0, direction: 'ltr' }}><Svg width={wide} height={high}><Line x1={0} x2={wide} y1={d.y(0)} y2={d.y(0)} stroke={t.color.inkMuted} strokeWidth={t.border.divider} />{d.groups.map((g, i) => (g.word ? <Word key={i} x={g.middle} y={high - 4} end="middle">{g.word}</Word> : null))}</Svg></View>;
}

export function BarChart(props: BarChartProps) {
  const { label, summary, at, bars, show = plain, loading, empty } = props;
  const all = !!props.stacked && bars.length > 1;
  return (
    <ChartBox {...(switches(props) ? { control: <SegmentedControl label="How the bars stand" size="sm" value={props.stacked ? 'together' : 'side'} onChange={(v) => props.onStacked!(v === 'together')} options={ways} /> } : {})} {...(at.length ? { bare: <Bare at={at} /> } : {})} label={label} summary={summary} none={noneOf(props)} high={high} {...(loading ? { loading } : {})} {...(empty === undefined ? {} : { empty })}
      figures={() => ({ heads: ['', ...bars.map((b) => b.name), ...(all ? ['In all'] : [])], rows: at.map((a, i) => [a, ...bars.map((b) => show(b.values[i] ?? 0)), ...(all ? [show(totalAt(bars, i))] : [])]) })}>
      <Bars {...props} show={show} />
    </ChartBox>
  );
}
