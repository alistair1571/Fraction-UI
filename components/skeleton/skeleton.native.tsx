import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, Text as NativeText, View, type DimensionValue } from 'react-native';
import { useFollow } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { waits, widths, type SkeletonProps } from './skeleton.props';

const ticks = Array.from({ length: 13 }, (_, i) => i / 12);

/** Blocks that hold a place. With the content inside, they fade as it comes in once it is ready. */
export function Skeleton({ children, ready = false, ...rest }: SkeletonProps) {
  const [was, setWas] = useState(ready);
  const [leaving, setLeaving] = useState(false);
  const began = useRef(Date.now());
  // If they were never seen, there is nothing to leave.
  if (was !== ready) { setWas(ready); setLeaving(ready && Date.now() - began.current > waits.blocks); }
  useEffect(() => { if (!ready) began.current = Date.now(); }, [ready]);
  if (children === undefined) return <Blocks {...rest} />;
  if (!ready) return <Blocks {...rest} />;
  return leaving ? <Arriving onDone={() => setLeaving(false)} blocks={<Blocks {...rest} at="shown" />}>{children}</Arriving> : <View>{children}</View>;
}
function Arriving({ blocks, onDone, children }: { blocks: ReactNode; onDone: () => void; children: ReactNode }) {
  const t = useTokens();
  const at = useFollow(1, 'effectSlow', { from: 0 });
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => { const timer = setTimeout(() => done.current(), t.motion.effectSlow.ms + 50); return () => clearTimeout(timer); }, [t.motion]);
  return (
    <View>
      <Animated.View style={{ opacity: at.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 0, 1] }) }}>{children}</Animated.View>
      <Animated.View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden', opacity: at.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0, 0] }) }]}>{blocks}</Animated.View>
    </View>
  );
}

function Blocks({ label, shape = 'rows', count = 3, picture, at = 'waiting' }: SkeletonProps & { at?: 'waiting' | 'shown' }) {
  const t = useTokens();
  const [stage, setStage] = useState<'waiting' | 'shown' | 'slow'>(at);
  useEffect(() => {
    if (at === 'shown') return;
    const timers = [setTimeout(() => setStage('shown'), waits.blocks), setTimeout(() => setStage('slow'), waits.words)];
    return () => timers.forEach(clearTimeout);
  }, [at]);
  // A slow, faint pulse that runs from the top left to the bottom right.
  const beat = useRef(new Animated.Value(0)).current;
  const still = t.reducedMotion || stage === 'waiting';
  useEffect(() => {
    if (still) { beat.setValue(0); return; }
    const run = Animated.loop(Animated.timing(beat, { toValue: 1, duration: 1800, easing: Easing.linear, useNativeDriver: true }));
    run.start();
    return () => run.stop();
  }, [still, beat]);
  const pulse = (late: number) => beat.interpolate({ inputRange: ticks, outputRange: ticks.map((x) => (still ? 1 : 0.725 + 0.275 * Math.cos(2 * Math.PI * (x - late / 1800)))) });
  // With very large text ListRow puts the value under the title.
  const under = t.fontScale > 1.5;
  const rows = shape === 'rows';
  const total = shape === 'figure' ? 1 : count;
  const side = (t.size.iconLg * 4) / 3;
  // Each block sits in a line of the text it stands for, so the height is the same.
  const bar = (width: DimensionValue, kind: 'strong' | 'caption' | 'small' | 'figure', late: number) => {
    const { fontSize = 0, lineHeight = 0 } = t.text[kind];
    return <View style={{ width, height: lineHeight * t.fontScale, justifyContent: 'center' }}><Animated.View style={{ height: fontSize * 0.7 * t.fontScale, borderRadius: t.radius.tag, backgroundColor: t.color.sunken, opacity: pulse(late) }} /></View>;
  };
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityLiveRegion="polite" style={{ opacity: stage === 'waiting' ? 0 : 1 }}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={rows && { paddingVertical: t.space.related, paddingHorizontal: t.space.inset, borderColor: t.color.line, borderTopWidth: i ? t.border.divider : 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.group, opacity: stage === 'slow' && i === 0 ? 0 : 1 }}>
            {rows ? <>
              {picture ? <Animated.View style={{ width: side, height: side, borderRadius: side / 2, backgroundColor: t.color.sunken, opacity: pulse(i * 120) }} /> : null}
              <View style={{ flex: 1, flexDirection: under ? 'column' : 'row', alignItems: under ? 'stretch' : 'center', columnGap: t.space.group, rowGap: t.space.pair }}>
                <View style={{ flex: under ? undefined : 1, gap: t.space.pair }}>{bar(widths[i % widths.length]!, 'strong', i * 120)}{bar('26%', 'caption', i * 120 + 80)}</View>
                {bar(2 * t.size.iconLg, 'strong', i * 120 + 200)}
              </View>
            </> : shape === 'figure' ? bar(5 * t.size.iconLg, 'figure', 0) : <View style={{ flex: 1 }}>{bar(i === total - 1 && total > 1 ? '60%' : '100%', 'small', i * 120)}</View>}
          </View>
          {stage === 'slow' && i === 0 ? <View style={[StyleSheet.absoluteFill, { justifyContent: 'center', paddingHorizontal: rows ? t.space.inset : 0 }]}><NativeText style={[t.text.small, { color: t.color.inkMuted }]}>{label}</NativeText></View> : null}
        </View>
      ))}
    </View>
  );
}
