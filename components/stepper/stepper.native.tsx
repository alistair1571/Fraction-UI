import { useEffect, useRef } from 'react';
import { Animated, Pressable, Text as NativeText, View, type DimensionValue } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { Enter, useFollow, useMoved, useSay, useShake } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { brief, stateOf, type StepperProps } from './stepper.props';

/** A line that fills as the step before it is done. */
function Fill({ on, down, size }: { on: boolean; down?: boolean; size: number }) {
  const t = useTokens();
  const part = useFollow(on ? 1 : 0, 'move', { layout: true }).interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return <View style={{ [down ? 'width' : 'height']: size, flex: 1, overflow: 'hidden', borderRadius: size, backgroundColor: t.color.controlLine }}><Animated.View style={{ width: down ? '100%' : part, height: down ? part : '100%', backgroundColor: t.color.action } as { width: DimensionValue }} /></View>;
}
function Mark({ n, state, problem }: { n: number; state: 'now' | 'done' | 'todo'; problem: string | undefined }) {
  const t = useTokens();
  const [x, shake] = useShake();
  const had = useRef(problem);
  useEffect(() => { if (problem && problem !== had.current) shake(); had.current = problem; });
  const moved = useMoved(state);
  const side = t.size.iconLg + t.space.pair;
  const full = state !== 'todo' && !problem;
  return (
    <Animated.View style={{ width: side, height: side, alignItems: 'center', justifyContent: 'center', borderRadius: side / 2, borderWidth: t.border.control, borderColor: problem ? t.color.negative : full ? t.color.action : t.color.controlLine, backgroundColor: full ? t.color.action : t.color.surface, transform: [{ translateX: x }] }}>
      {problem ? <Glyph name="error" size="sm" color={t.color.negative} />
        : state === 'done' ? <Enter as="pop" still={!moved}><Glyph name="check" size="sm" color={t.color.onAction} /></Enter>
        : <NativeText style={[t.text.caption, { color: full ? t.color.onAction : t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{n}</NativeText>}
    </Animated.View>
  );
}

export function Stepper({ label, steps, current, onStep, direction = 'across' }: StepperProps) {
  const t = useTokens();
  const now = steps[current];
  const moved = useMoved(current);
  useSay(moved ? [brief({ steps, current }), now?.label].filter(Boolean).join(', ') : '');
  const canGo = (i: number) => !!onStep && i < current;
  const press = (i: number) => (canGo(i) ? { onPress: () => onStep!(i), accessibilityRole: 'button' as const } : { disabled: true, accessibilityRole: 'text' as const });
  const words = (i: number, center?: boolean) => {
    const s = steps[i]!;
    const { state } = stateOf({ steps, current }, i);
    const under = s.problem ?? s.detail;
    const align = center ? ({ textAlign: 'center' } as const) : {};
    return (
      <View style={{ flexShrink: 1, gap: t.space.pair }}>
        <NativeText style={[t.text.strong, align, { color: state === 'todo' ? t.color.inkMuted : t.color.ink }]}>{s.label}</NativeText>
        {under ? <NativeText style={[t.text.caption, align, { color: s.problem ? t.color.negative : t.color.inkMuted }]}>{under}</NativeText> : null}
      </View>
    );
  };
  if (direction === 'down') return (
    <View accessibilityRole="list" accessibilityLabel={label}>
      {steps.map((s, i) => {
        const { state, words: said } = stateOf({ steps, current }, i);
        const last = i === steps.length - 1;
        return (
          <Pressable key={i} accessible accessibilityLabel={[said, s.detail].filter(Boolean).join(', ')} accessibilityState={{ selected: state === 'now' }} {...press(i)} style={({ pressed }) => ({ flexDirection: 'row', gap: t.space.group, minHeight: last ? undefined : t.size.row, opacity: pressed ? 0.7 : 1 })}>
            <View style={{ alignItems: 'center', gap: t.space.pair, paddingBottom: last ? 0 : t.space.pair }}><Mark n={i + 1} state={state} problem={s.problem} />{last ? null : <Fill down on={state === 'done'} size={t.border.control} />}</View>
            <View style={{ flex: 1, paddingTop: t.space.pair, paddingBottom: last ? 0 : t.space.group }}>{words(i)}</View>
          </Pressable>
        );
      })}
    </View>
  );
  if (t.width >= t.breakpoints.medium) return (
    <View accessibilityRole="list" accessibilityLabel={label} style={{ flexDirection: 'row' }}>
      {steps.map((s, i) => {
        const { state, words: said } = stateOf({ steps, current }, i);
        return (
          <Pressable key={i} accessible accessibilityLabel={[said, s.detail].filter(Boolean).join(', ')} accessibilityState={{ selected: state === 'now' }} {...press(i)} style={({ pressed }) => ({ flex: 1, gap: t.space.related, opacity: pressed ? 0.7 : 1 })}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight }}>
              {i ? <Fill on={i <= current} size={t.border.control} /> : <View style={{ flex: 1 }} />}
              <Mark n={i + 1} state={state} problem={s.problem} />
              {i < steps.length - 1 ? <Fill on={i < current} size={t.border.control} /> : <View style={{ flex: 1 }} />}
            </View>
            <View style={{ alignItems: 'center', paddingHorizontal: t.space.pair }}>{words(i, true)}</View>
          </Pressable>
        );
      })}
    </View>
  );
  return (
    <View accessibilityLabel={label} style={{ gap: t.space.pair }}>
      <NativeText style={[t.text.caption, { color: t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{brief({ steps, current })}</NativeText>
      {now ? <Enter key={current} still={!moved}><NativeText style={[t.text.strong, { color: t.color.ink }]}>{now.label}</NativeText></Enter> : null}
      {now?.problem ? <NativeText style={[t.text.caption, { color: t.color.negative }]}>{now.problem}</NativeText> : null}
      <View style={{ flexDirection: 'row', gap: t.space.pair }}>
        {steps.map((s, i) => {
          const part = <View style={{ flexDirection: 'row' }}><Fill on={i <= current} size={2 * t.space.pair} /></View>;
          return canGo(i)
            ? <Pressable key={i} accessibilityRole="button" accessibilityLabel={`Back to ${s.label}`} hitSlop={{ top: t.space.group, bottom: t.space.group }} onPress={() => onStep!(i)} style={{ flex: 1, paddingVertical: t.space.related }}>{part}</Pressable>
            : <View key={i} style={{ flex: 1, paddingVertical: t.space.related }}>{part}</View>;
        })}
      </View>
    </View>
  );
}
