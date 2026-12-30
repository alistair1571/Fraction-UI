import { useState } from 'react';
import { Text as NativeText, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { arcPath, plain, share, sum } from '../shared/chart-base';
import { ChartBox, hueColor, Mark, usePoint, useShape, useWide } from '../shared/chart.native';
import { Press } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { Shown } from '../shared/shown.native';
import { box as size, gap, radius, slicesOf, type DonutChartProps, type Slice } from './donut-chart.props';

function Ring({ label, slices, total, show, onPress }: { label: string; slices: Slice[]; total: string; show: (n: number) => string; onPress: ((name: string) => void) | undefined }) {
  const t = useTokens();
  const { wide, onLayout } = useWide();
  const [on, setOn] = useState<number>();
  const names = slices.map((s) => s.name).sort();
  const by = names.map((n) => slices.find((x) => x.name === n)!);
  const ends = useShape(by.flatMap((s) => [s.from, s.to]));
  const thick = useShape(by.map((s) => (on !== undefined && slices[on]?.name === s.name ? 20 : 14)), 'moveFast');
  const nameOf = (i: number) => { const s = slices[i]!; return `${s.name}: ${show(s.value)}, ${s.share}`; };
  const find = (x: number, y: number) => {
    const dx = x - size / 2, dy = y - size / 2, far = Math.hypot(dx, dy);
    if (far < radius * 0.6 || far > radius * 1.3) return undefined;
    const part = (Math.atan2(dy, dx) / (2 * Math.PI) + 1.25) % 1;
    const i = slices.findIndex((s) => part >= s.from && part < s.to);
    return i < 0 ? undefined : i;
  };
  const point = usePoint({ count: slices.length, at: on, onAt: setOn, label, name: nameOf, find, start: 0, onPress: onPress ? (i) => { if (!slices[i]!.rest) onPress(slices[i]!.name); } : undefined });
  const here = on === undefined ? undefined : slices[on];
  const under = wide < 360 * t.fontScale;
  return (
    <View onLayout={onLayout} style={{ flexDirection: under ? 'column' : 'row', alignItems: under ? 'stretch' : 'center', gap: t.space.inset }}>
      <View {...point} style={{ width: size, height: size }}>
        <View pointerEvents="none">
          <Svg width={size} height={size} style={{ overflow: 'visible' }}>
            {slices.map((s, i) => {
              const k = names.indexOf(s.name), from = ends[2 * k] ?? s.from, to = ends[2 * k + 1] ?? s.to;
              const inset = slices.length > 1 ? Math.min(gap / 2, (to - from) / 3) : 0;
              return to > from ? <Path key={s.name} d={arcPath(size / 2, radius, from + inset, to - inset)} fill="none" stroke={hueColor(t, s.hue)} strokeWidth={thick[k] ?? 14} opacity={on !== undefined && on !== i ? 0.3 : 1} /> : null;
            })}
          </Svg>
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', top: '14%', bottom: '14%', left: '14%', right: '14%', alignItems: 'center', justifyContent: 'center', gap: t.space.pair }}>
          {here ? <NativeText numberOfLines={1} adjustsFontSizeToFit style={[t.text.figure, { color: t.color.ink, fontVariant: ['tabular-nums'] }]}>{show(here.value)}</NativeText> : <Shown text={show(sum(slices.map((s) => s.value)))} style={[t.text.figure, { color: t.color.ink }]} />}
          <NativeText style={[t.text.caption, { color: t.color.inkMuted, textAlign: 'center' }]}>{here ? `${here.name}, ${here.share}` : total}</NativeText>
        </View>
      </View>
      <View style={{ flex: under ? undefined : 1 }}>
        {slices.map((s, i) => {
          const away = on !== undefined && on !== i, ink = away ? t.color.inkMuted : t.color.ink;
          const inside = <><View style={{ opacity: away ? 0.35 : 1 }}><Mark hue={s.hue} /></View><NativeText style={[t.text.small, { flex: 1, color: ink }]}>{s.name}</NativeText><NativeText style={[t.text.strong, { color: ink, fontVariant: ['tabular-nums'] }]}>{show(s.value)}</NativeText><NativeText style={[t.text.caption, { minWidth: 2 * t.space.inset, color: t.color.inkMuted, textAlign: 'right', fontVariant: ['tabular-nums'] }]}>{s.share}</NativeText></>;
          const one = { accessible: true, accessibilityLabel: nameOf(i), style: { flexDirection: 'row', alignItems: 'center', gap: t.space.related, minHeight: onPress ? t.target : 4 * t.space.related } } as const;
          return onPress && !s.rest ? <Press key={s.name} accessibilityRole="button" {...one} onPress={() => onPress(s.name)}>{inside}</Press> : <View key={s.name} {...one}>{inside}</View>;
        })}
      </View>
    </View>
  );
}

export function DonutChart({ label, summary, parts, total, show = plain, onPress, loading, empty }: DonutChartProps) {
  const slices = slicesOf(parts);
  const all = sum(parts.map((p) => p.value));
  return (
    <ChartBox label={label} summary={summary} none={!slices.length} high={size} {...(loading ? { loading } : {})} {...(empty === undefined ? {} : { empty })}
      figures={() => ({ heads: ['', 'Amount', 'Share'], rows: [...[...parts].sort((a, b) => b.value - a.value).map((p) => [p.name, show(p.value), share(p.value, all)]), [total, show(all), '100%']] })}>
      <Ring label={label} slices={slices} total={total} show={show} onPress={onPress} />
    </ChartBox>
  );
}
