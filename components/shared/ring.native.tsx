import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTokens } from './provider.native';
import { useTween } from './tween';

const round = 2 * Math.PI * 9;
/** The ring before the words. It turns, or fills, and then closes round a tick or a cross. */
export function Ring({ part, result }: { part?: number | undefined; result?: 'done' | 'failed' | undefined }) {
  const t = useTokens();
  const side = (t.size.iconMd + t.space.pair) * t.fontScale;
  const turn = useRef(new Animated.Value(0)).current;
  const spins = part === undefined && !result && !t.reducedMotion;
  useEffect(() => {
    if (!spins) { turn.setValue(0); return; }
    const run = Animated.loop(Animated.timing(turn, { toValue: 1, duration: 1000, easing: Easing.linear, useNativeDriver: true }));
    run.start();
    return () => run.stop();
  }, [spins, turn]);
  const time = () => (t.reducedMotion ? { ms: 0, curve: t.motion.moveFast.curve } : t.motion.moveFast);
  const [arc = 0, sign = 0] = useTween([result ? 1 : part ?? 0.3, result ? 1 : 0], time);
  const color = result === 'done' ? t.color.positive : result === 'failed' ? t.color.negative : t.color.ink;
  const drawn = (long: number) => ({ strokeDasharray: [long, long], strokeDashoffset: long * (1 - Math.min(1, sign)) });
  return (
    <Animated.View style={{ width: side, height: side, transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
      <Svg width={side} height={side} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <Circle cx={12} cy={12} r={9} stroke={t.color.line} />
        <Circle cx={12} cy={12} r={9} strokeDasharray={[round, round]} strokeDashoffset={round * (1 - Math.min(1, arc))} transform="rotate(-90 12 12)" />
        {result === 'done' ? <Path d="M8 12.4l2.8 2.8L16 9.6" {...drawn(12)} /> : null}
        {result === 'failed' ? <><Path d="M9 9l6 6" {...drawn(9)} /><Path d="M15 9l-6 6" {...drawn(9)} /></> : null}
      </Svg>
    </Animated.View>
  );
}
