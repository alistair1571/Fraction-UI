import { useEffect, useRef, useState } from 'react';
import { Animated, Text as NativeText, View } from 'react-native';
import { useFollow } from '../shared/motion.native';
import { usePan } from '../shared/pan.native';
import { useTokens } from '../shared/provider.native';
import { perStep, stepped, type By } from './numbers';

/** The words in front of a number, as a handle. Right is more. A press only goes to the number. */
export function Scrub({ prefix, value, onChange, by, press }: { prefix: string; value: string; onChange: (value: string) => void; by: By; press: () => void }) {
  const t = useTokens();
  const [held, setHeld] = useState(false);
  const now = useRef(value);
  useEffect(() => { now.current = value; });
  const was = useRef(0);
  const run = useRef(new Animated.Value(0)).current;
  const gone = useRef(0);
  const seen = useFollow(held && !t.reducedMotion ? 1 : 0, 'effect');
  const pan = usePan({
    starts: true, takes: (g) => Math.abs(g.dx) > 3, keeps: () => true,
    down: () => { was.current = 0; },
    move: (_, g) => {
      if (Math.abs(g.dx) > 3) setHeld(true);
      const steps = Math.trunc((g.dx - was.current) / perStep);
      if (!steps) return;
      was.current += steps * perStep;
      const next = stepped(now.current, steps, by);
      // At a limit nothing is saved up, so that turning back starts at once.
      if (next === now.current) { was.current = g.dx; return; }
      now.current = next;
      gone.current += steps * perStep;
      run.setValue(gone.current % t.space.related);
      onChange(next);
    },
    up: (_, g) => { setHeld(false); if (Math.abs(g.dx) <= 3) press(); },
    cancel: () => setHeld(false),
  });
  return (
    <>
      <View {...pan} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ alignSelf: 'stretch', minWidth: t.size.controlMd, minHeight: t.target - 2 * t.border.focus, alignItems: 'center', justifyContent: 'center', marginLeft: -t.space.group, paddingHorizontal: t.space.related, borderTopLeftRadius: t.radius.control, borderBottomLeftRadius: t.radius.control, backgroundColor: held ? t.color.sunken : 'transparent' }}>
        <NativeText style={[t.text.body, { color: held ? t.color.ink : t.color.inkMuted }]}>{prefix}</NativeText>
      </View>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', bottom: 0, left: t.radius.control, right: t.radius.control, height: t.space.tight, overflow: 'hidden', opacity: seen }}>
        <Animated.View style={{ position: 'absolute', left: -t.space.related, flexDirection: 'row', gap: t.space.related - t.border.card, transform: [{ translateX: run }] }}>{Array.from({ length: 80 }, (_, i) => <View key={i} style={{ width: t.border.card, height: t.space.tight, backgroundColor: t.color.inkMuted }} />)}</Animated.View>
      </Animated.View>
    </>
  );
}
