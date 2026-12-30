import { useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Text as NativeText, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Button } from '../button/button.native';
import { Glyph } from '../icon/icon.native';
import { figureIn } from '../shared/figure';
import { Press, useFollow, useMoved } from '../shared/motion.native';
import { useGo, useTokens } from '../shared/provider.native';
import { Roll } from '../shared/roll.native';
import { stateOf, usePaused, wordsOf } from './live';
import { described, pointsOf, sentence, unknown, type MetricCardProps } from './metric-card.props';

function Trend({ label, trend, at, onAt, onPress }: { label: string; trend: NonNullable<MetricCardProps['trend']>; at: number | undefined; onAt: (at: number | undefined) => void; onPress: (() => void) | undefined }) {
  const t = useTokens();
  const [wide, setWide] = useState(0);
  const high = t.size.row * 1.2;
  const points = pointsOf(trend);
  const last = trend.length - 1;
  const on = points[at ?? last]!;
  const dot = t.space.pair * 5;
  const x = useFollow(on.x * wide - dot / 2, 'moveFast');
  const y = useFollow(on.y * high - dot / 2, 'moveFast');
  const seen = useFollow(at === undefined ? 0 : 1);
  const now = useRef({ wide, last, onAt, onPress });
  now.current = { wide, last, onAt, onPress };
  const pan = useMemo(() => {
    let start = 0;
    const go = (px: number) => { const { wide: w, last: n } = now.current; if (w) now.current.onAt(Math.max(0, Math.min(n, Math.round((px / w) * n)))); };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > Math.abs(g.dy),
      // The page may still take over to scroll.
      onPanResponderTerminationRequest: (_, g) => Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderGrant: (e) => { start = e.nativeEvent.locationX; go(start); },
      onPanResponderMove: (_, g) => go(start + g.dx),
      onPanResponderRelease: (_, g) => { now.current.onAt(undefined); if (Math.hypot(g.dx, g.dy) < 6) now.current.onPress?.(); },
      onPanResponderTerminate: () => now.current.onAt(undefined),
    });
  }, []);
  const step = (by: number) => onAt(Math.max(0, Math.min(last, (at ?? last) + by)));
  const p = trend[at ?? last]!;
  return (
    <View
      {...pan.panHandlers}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={`${label}, over time`}
      accessibilityHint={described(trend)}
      accessibilityValue={{ text: `${p.label}, ${p.shown}` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => step(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
      onLayout={(e) => setWide(e.nativeEvent.layout.width)}
      style={{ height: high, marginHorizontal: t.space.inset, marginBottom: t.space.inset }}
    >
      {wide ? <View pointerEvents="none"><Svg width={wide} height={high} style={{ overflow: 'visible' }}><Path d={points.map((q, i) => `${i ? 'L' : 'M'}${(q.x * wide).toFixed(1)} ${(q.y * high).toFixed(1)}`).join('')} fill="none" stroke={t.color.data1} strokeWidth={1.75} strokeLinejoin="round" strokeLinecap="round" /></Svg></View> : null}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: dot, height: dot, borderRadius: dot, borderWidth: t.border.focus, borderColor: t.color.surface, backgroundColor: t.color.data1, opacity: seen, transform: [{ translateX: x }, { translateY: y }] }} />
    </View>
  );
}

export function MetricCard(own: MetricCardProps) {
  const props = usePaused(own);
  const { label, value, change, trend, note, href, loading, live } = props;
  const t = useTokens();
  const go = useGo();
  const [at, setAt] = useState<number>();
  const line = trend && trend.length > 1 && !loading && value !== null ? trend : undefined;
  const on = at === undefined ? undefined : line?.[Math.min(at, line.length - 1)];
  const text = on?.shown ?? value ?? unknown;
  const n = on?.value ?? figureIn(text);
  const moved = useMoved(text);
  const words = on ? on.label : note ?? change?.text;
  const color = !on && !note && change?.good !== undefined && change.way !== 'same' ? (change.good ? t.color.positive : t.color.negative) : t.color.inkMuted;
  const state = live && !loading ? stateOf(live) : undefined;
  const figure = [t.text.figure, { color: state === 'cut' ? t.color.inkMuted : t.color.ink }];
  const small = (t.text.small.lineHeight ?? 0) * t.fontScale;
  const open = href === undefined ? undefined : () => go(href);
  const top = (
    <View style={{ gap: t.space.pair, padding: t.space.inset }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: t.space.inset }}>
        <NativeText style={[t.text.small, { color: t.color.inkMuted }]}>{label}</NativeText>
        {live && state ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight }}><View style={{ width: 3.5 * t.space.pair, height: 3.5 * t.space.pair, borderRadius: t.space.tight, backgroundColor: state === 'live' ? t.color.positive : t.color.dataRest }} /><NativeText style={[t.text.caption, { color: t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{wordsOf(live)}</NativeText></View> : null}
      </View>
      {loading ? <View style={{ height: (t.text.figure.lineHeight ?? 0) * t.fontScale, justifyContent: 'center' }}><View style={{ width: 5 * t.size.iconLg, height: (t.text.figure.fontSize ?? 0) * 0.7, borderRadius: t.radius.tag, backgroundColor: t.color.sunken }} /></View>
        // Until it changes it is one piece of text, which can get smaller to fit.
        : moved && n !== null && value !== null ? <Roll text={text} value={n} style={figure} /> : <NativeText numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[...figure, { fontVariant: ['tabular-nums'] }]}>{text}</NativeText>}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight, minHeight: words || loading ? small : 0 }}>
        {!loading && !on && !note && change && change.way !== 'same' ? <View style={{ transform: [{ rotate: change.way === 'down' ? '180deg' : '0deg' }] }}><Glyph name="send" size="sm" color={color} /></View> : null}
        {!loading && words ? <NativeText style={[t.text.small, { flexShrink: 1, color, fontVariant: ['tabular-nums'] }]}>{words}</NativeText> : null}
      </View>
    </View>
  );
  const said = { accessible: true, accessibilityLabel: sentence(props), accessibilityState: { busy: !!loading } } as const;
  return (
    <View style={{ flexGrow: 1, flexShrink: 1, borderRadius: t.radius.card, borderWidth: t.border.card, borderColor: t.color.line, backgroundColor: t.color.surface, ...(t.shadow.card === 'none' ? {} : { boxShadow: t.shadow.card }) }}>
      {open ? <Press {...said} accessibilityRole="link" onPress={open}>{top}</Press> : <View {...said}>{top}</View>}
      {line ? <Trend label={label} trend={line} at={at} onAt={setAt} onPress={open} /> : null}
      {live && state ? <View style={{ alignSelf: 'flex-start', marginHorizontal: t.space.inset, marginBottom: t.space.inset }}><Button label={live.paused ? 'Carry on' : 'Pause'} about={label} variant="secondary" size="sm" onPress={() => live.onPause(!live.paused)} /></View> : null}
    </View>
  );
}
