import { useState } from 'react';
import { Animated, Text as NativeText, View } from 'react-native';
import { plain, type Hue } from '../shared/chart-base';
import { ChartBox, hueColor, Key, onHue, usePoint, useWide } from '../shared/chart.native';
import { useFollow } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { piecesOf, type SplitBarProps } from './split-bar.props';

function Piece({ grow, hue, dim, first, share }: { grow: number; hue: Hue | undefined; dim: boolean; first: boolean; share: string | undefined }) {
  const t = useTokens();
  const at = useFollow(grow, 'move', { layout: true });
  return (
    <Animated.View style={{ flexGrow: at, flexBasis: 0, justifyContent: 'center', overflow: 'hidden', borderRadius: t.space.pair, marginLeft: first || !grow ? 0 : 2 * t.space.pair, backgroundColor: hue === undefined ? t.color.sunken : hueColor(t, hue), opacity: dim ? 0.3 : 1 }}>
      {share && hue !== undefined ? <NativeText numberOfLines={1} style={[t.text.micro, { paddingHorizontal: t.space.related, color: onHue(t, hue), fontVariant: ['tabular-nums'] }]}>{share}</NativeText> : null}
    </Animated.View>
  );
}
function Bar({ label, parts, of, show, tall }: Pick<SplitBarProps, 'label' | 'parts' | 'of' | 'tall'> & { show: (n: number) => string }) {
  const t = useTokens();
  const { wide, onLayout } = useWide();
  const [on, setOn] = useState<number>();
  const { pieces, left, whole } = piecesOf(parts, of);
  const find = (x: number) => { let to = 0; const i = pieces.findIndex((p) => (to += p.value) >= (x / wide) * whole); return i < 0 ? undefined : i; };
  const point = usePoint({ count: pieces.length, at: on, onAt: setOn, label, start: 0, name: (i) => `${pieces[i]!.name}: ${show(pieces[i]!.value)}, ${pieces[i]!.share}`, find });
  return <>
    <View {...point} onLayout={onLayout} hitSlop={t.space.group}>
      <View pointerEvents="none" style={{ flexDirection: 'row', direction: 'ltr', height: tall ? 3.5 * t.space.related : 2 * t.space.pair, ...(tall ? { overflow: 'hidden', borderRadius: t.radius.tag } : {}) }}>
        {pieces.map((p, i) => <Piece key={p.name} grow={p.value} hue={p.hue} dim={on !== undefined && on !== i} first={!i} share={tall && (p.value / (whole || 1)) * wide > 42 * t.fontScale ? p.share : undefined} />)}
        {of !== undefined ? <Piece grow={left} hue={undefined} dim={false} first={false} share={undefined} /> : null}
      </View>
    </View>
    <Key items={pieces.map((p) => ({ name: p.name, hue: p.hue, shown: show(p.value) }))} />
  </>;
}

export function SplitBar({ label, summary, parts, of, show = plain, tall, loading }: SplitBarProps) {
  const { pieces, left } = piecesOf(parts, of);
  return (
    <ChartBox label={label} summary={summary} none={!pieces.length} high={tall ? 28 : 4} {...(loading ? { loading } : {})}
      figures={() => ({ heads: ['', 'Amount', 'Share'], rows: [...pieces.map((p) => [p.name, show(p.value), p.share]), ...(of !== undefined && left ? [['Left', show(left), `${100 - Math.round((100 * (of - left)) / of)}%`]] : [])] })}>
      <Bar label={label} parts={parts} show={show} {...(of === undefined ? {} : { of })} {...(tall ? { tall } : {})} />
    </ChartBox>
  );
}
