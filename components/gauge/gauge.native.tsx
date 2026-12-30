import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Text as NativeText, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Glyph } from '../icon/icon.native';
import { arcPath, plain } from '../shared/chart-base';
import { useWide } from '../shared/chart.native';
import { useFollow } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { Shown } from '../shared/shown.native';
import { box, radius, readingOf, turn, type GaugeProps } from './gauge.props';

export function Gauge(props: GaugeProps) {
  const { label, value, min, max, says, show = plain, line, empty = 'Not known' } = props;
  const t = useTokens();
  const { wide, onLayout } = useWide();
  const { state, at, from, to } = readingOf(props);
  const bad = state === 'caution' || state === 'negative';
  const tone = bad ? t.color[state] : t.color.ink;
  const amount = value === null ? '–' : show(value);
  const words = value === null ? empty : says;
  // Said once, as it crosses out of the range. Small changes are not.
  const was = useRef(state);
  useEffect(() => { if (was.current !== state && bad) AccessibilityInfo.announceForAccessibility(`${label}: ${amount}, ${words}`); was.current = state; }, [state, bad, label, amount, words]);
  const hand = useFollow(at, 'move');
  const side = t.size.iconMd;
  const dot = <View style={{ width: side, height: side, borderRadius: side, borderWidth: t.space.pair, borderColor: t.color.surface, backgroundColor: tone }} />;
  const said = <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.pair }}>{bad ? <Glyph name="warning" size="sm" color={tone} /> : null}<NativeText style={[t.text.caption, { flexShrink: 1, color: bad ? tone : t.color.inkMuted, textAlign: line ? 'left' : 'center' }]}>{words}</NativeText></View>;
  const name = <NativeText style={[t.text.strong, { color: t.color.ink }]}>{label}</NativeText>;
  const whole = { accessible: true, accessibilityLabel: value === null ? `${label}: ${empty}` : `${label}: ${amount}, ${says}`, ...(value === null ? {} : { accessibilityHint: `Between ${show(min)} and ${show(max)}` }) } as const;
  if (line) return (
    <View {...whole} style={{ gap: t.space.pair }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: t.space.group }}>{name}<Shown text={amount} style={[t.text.strong, { color: t.color.ink }]} /></View>
      <View onLayout={onLayout} style={{ height: side, justifyContent: 'center', direction: 'ltr' }}>
        <View style={{ height: t.space.pair, borderRadius: t.space.pair, backgroundColor: t.color.line }} />
        <View style={{ position: 'absolute', left: `${from * 100}%`, width: `${(to - from) * 100}%`, height: 3 * t.space.pair, borderRadius: t.space.tight, backgroundColor: t.color.data1 }} />
        {value === null ? null : <Animated.View style={{ position: 'absolute', left: 0, transform: [{ translateX: hand.interpolate({ inputRange: [0, 1], outputRange: [0, wide - side] }) }] }}>{dot}</Animated.View>}
      </View>
      {said}
    </View>
  );
  const dial = Math.min(box, wide);
  return (
    <View {...whole} onLayout={onLayout} style={{ alignItems: 'center', gap: t.space.related }}>
      {name}
      <View style={{ width: dial, height: dial, direction: 'ltr' }}>
        <Svg width={dial} height={dial} viewBox={`0 0 ${box} ${box}`}>
          <Path d={arcPath(box / 2, radius, turn(0) + 1, turn(1) + 1)} fill="none" stroke={t.color.line} strokeWidth={3} strokeLinecap="round" />
          <Path d={arcPath(box / 2, radius, turn(from) + 1, turn(to) + 1)} fill="none" stroke={t.color.data1} strokeWidth={7} strokeLinecap="round" />
        </Svg>
        {value === null ? null : <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', transform: [{ rotate: hand.interpolate({ inputRange: [0, 1], outputRange: ['-135deg', '135deg'] }) }] }}><View style={{ marginTop: dial / 18 - side / 2 }}>{dot}</View></Animated.View>}
        <View style={{ position: 'absolute', top: '12%', bottom: '12%', left: '12%', right: '12%', alignItems: 'center', justifyContent: 'center' }}><Shown text={amount} style={[t.text.figure, { color: t.color.ink }]} />{said}</View>
        <View style={{ position: 'absolute', left: '16%', right: '16%', bottom: 0, flexDirection: 'row', justifyContent: 'space-between' }}>{[min, max].map((n) => <NativeText key={n} style={[t.text.caption, { color: t.color.inkMuted }]}>{show(n)}</NativeText>)}</View>
      </View>
    </View>
  );
}
