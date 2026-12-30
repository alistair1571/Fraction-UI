import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Text as NativeText, View } from 'react-native';
import { Changing } from '../shared/letters.native';
import { animate, useFollow } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { Ring } from '../shared/ring.native';
import { partOf, type ProgressProps } from './progress.props';

export function Progress({ look = 'line', ...props }: ProgressProps) {
  return look === 'line' ? <Lined {...props} /> : <Small look={look} {...props} />;
}

function Lined({ label, value, max = 100, amount, detail, limit, tone = 'default' }: ProgressProps) {
  const t = useTokens();
  const known = value !== undefined;
  const part = known ? partOf(value, max) : 0;
  const width = useRef(new Animated.Value(part)).current;
  const along = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const move = animate(width, part, t, 'move', { layout: true });
    move.start();
    return () => move.stop();
  }, [part, width, t.reducedMotion, t.motion]);
  useEffect(() => {
    if (known || t.reducedMotion) return;
    along.setValue(0);
    const run = Animated.loop(Animated.timing(along, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.ease), useNativeDriver: false }));
    run.start();
    return () => run.stop();
  }, [known, along, t.reducedMotion]);
  const full = known && value >= max;
  // Read aloud when it starts and when it is full, not at every step.
  useEffect(() => { if (!limit) AccessibilityInfo.announceForAccessibility(full && amount ? `${label}, ${amount}` : label); }, [full, limit, label]);
  const muted = [t.text.caption, { color: t.color.inkMuted, fontVariant: ['tabular-nums' as const] }];
  const backgroundColor = tone === 'default' ? t.color.ink : t.color[tone];
  const height = 2 * t.space.pair;
  return (
    <View
      accessible
      accessibilityRole={limit ? undefined : 'progressbar'}
      accessibilityLabel={label}
      accessibilityHint={detail}
      accessibilityValue={known ? { min: 0, max, now: Math.min(max, Math.max(0, value)), ...(amount ? { text: amount } : {}) } : amount ? { text: amount } : undefined}
      style={{ gap: t.space.related }}
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: t.space.group, rowGap: t.space.pair }}>
        <NativeText style={[t.text.strong, { color: t.color.ink, flexShrink: 1 }]}>{label}</NativeText>
        {amount ? <NativeText style={muted}>{amount}</NativeText> : null}
      </View>
      <View style={{ height, overflow: 'hidden', borderRadius: t.space.pair, backgroundColor: t.color.line }}>
        {/* Held still, a short piece would read as a real amount. A faint full line does not. */}
        {known ? <Animated.View style={{ height, borderRadius: t.space.pair, backgroundColor, width: width.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }} />
          : t.reducedMotion ? <View style={{ height, backgroundColor, opacity: 0.35 }} />
          : <Animated.View style={{ position: 'absolute', height, width: '30%', borderRadius: t.space.pair, backgroundColor, left: along.interpolate({ inputRange: [0, 1], outputRange: ['-30%', '100%'] }) }} />}
      </View>
      {detail ? <NativeText style={muted}>{detail}</NativeText> : null}
    </View>
  );
}

/** A soft light that passes through the words. It is the same words in ink, seen through a window that moves. */
function Light({ label }: { label: string }) {
  const t = useTokens();
  const [wide, setWide] = useState(0);
  const at = useRef(new Animated.Value(0)).current;
  const still = t.reducedMotion || !wide;
  useEffect(() => {
    if (still) return;
    at.setValue(0);
    const run = Animated.loop(Animated.sequence([Animated.timing(at, { toValue: 1, duration: 2000, easing: Easing.linear, useNativeDriver: true }), Animated.delay(600)]));
    run.start();
    return () => run.stop();
  }, [still, at, label]);
  const seen = useFollow(1, 'effect');
  const words = (color: string) => <NativeText numberOfLines={1} style={[t.text.small, { color, width: wide || undefined }]}>{label}</NativeText>;
  const pane = (part: number, opacity: number) => {
    const across = wide * part;
    const x = at.interpolate({ inputRange: [0, 1], outputRange: [-across, wide + across * 0.2] });
    return <Animated.View key={part} style={{ position: 'absolute', top: 0, bottom: 0, left: ((0.4 - part) / 2) * wide, width: across, overflow: 'hidden', opacity, transform: [{ translateX: x }] }}><Animated.View style={{ width: wide, transform: [{ translateX: Animated.multiply(Animated.add(x, ((0.4 - part) / 2) * wide), -1) }] }}>{words(t.color.ink)}</Animated.View></Animated.View>;
  };
  return (
    <Animated.View style={{ flexShrink: 1, overflow: 'hidden', opacity: seen }}>
      <NativeText onLayout={(e) => setWide(Math.ceil(e.nativeEvent.layout.width))} style={[t.text.small, { color: t.color.inkMuted }]}>{label}</NativeText>
      {still ? null : <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}>{[0.4, 0.25, 0.1].map((part) => pane(part, 0.4))}</View>}
    </Animated.View>
  );
}

function Small({ look, label, value, max = 100, amount, result }: ProgressProps & { look: 'mark' | 'words' }) {
  const t = useTokens();
  const known = value !== undefined;
  // Read aloud when it starts, and when the words change to say how it went.
  useEffect(() => { AccessibilityInfo.announceForAccessibility(label); }, [label]);
  const style = { ...t.text.small, color: t.color.ink };
  return (
    <View accessible accessibilityRole={result ? undefined : 'progressbar'} accessibilityLabel={amount ? `${label}, ${amount}` : label} accessibilityValue={known && !result ? { min: 0, max, now: Math.min(max, Math.max(0, value)) } : undefined} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.related }}>
      {look === 'mark' ? <Ring part={known ? partOf(value, max) / 100 : undefined} result={result} /> : null}
      {look === 'mark' ? <Changing words={label} how="roll" any style={style}>{(more) => <NativeText {...more}>{label}</NativeText>}</Changing> : <Light label={label} />}
      {amount ? <NativeText style={[t.text.caption, { color: t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{amount}</NativeText> : null}
    </View>
  );
}
