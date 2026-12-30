import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { pathOf } from '../shared/chart-base';
import { useShape } from '../shared/chart.native';
import { useTokens } from '../shared/provider.native';
import { box, least, sparkOf, type SparklineProps } from './sparkline.props';

/** Nothing can hover on a phone, so a single figure is not pointed out. The summary is what is read. */
export function Sparkline({ summary, values, bars = false, scale }: SparklineProps) {
  const t = useTokens();
  const enough = values.length >= least;
  const { spots, blocks } = enough ? sparkOf(values, bars, scale) : { spots: [], blocks: [] };
  const ys = useShape(bars ? blocks.map((b) => b.high) : spots.map((s) => s.y), 'moveFast');
  const high = box.high * t.fontScale;
  const line = spots.map((s, i) => ({ x: s.x, y: ys[i] ?? s.y }));
  const last = line.at(-1);
  return (
    <Svg width={high * 4} height={high} viewBox={`0 0 ${box.wide} ${box.high}`} accessible accessibilityRole="image" accessibilityLabel={summary}>
      {bars ? blocks.map((b, i) => { const h = ys[i] ?? b.high; return <Rect key={i} x={b.x} y={box.high - h} width={b.wide} height={h} rx={1} fill={i === blocks.length - 1 ? t.color.data1 : t.color.dataRest} />; })
        : last ? <><Path d={pathOf(line)} fill="none" stroke={t.color.inkMuted} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" /><Circle cx={last.x} cy={last.y} r={3.5} fill={t.color.data1} stroke={t.color.surface} strokeWidth={1.5} /></> : null}
    </Svg>
  );
}
