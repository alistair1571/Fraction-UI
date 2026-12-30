import { useContext, useEffect, useRef, type ReactNode } from 'react';
import { Animated, Pressable, Text as NativeText, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { FieldContext } from '../form-field/field-context';
import { icons } from '../icon/icons';
import { animate, Enter, useFollow } from '../shared/motion.native';
import { useGo, useTap, useTokens } from '../shared/provider.native';
import { averageOf, meanings, part, reviews, starName, type RatingProps } from './rating.props';

const shape = (icons.star as readonly (readonly [string, Record<string, unknown>])[])[0]![1] as { d: string };
/** An outline, and gold over the part that is filled. */
function Star({ full, side }: { full: number; side: number }) {
  const t = useTokens();
  const draw = (color: string, filled: boolean) => <Svg width={side} height={side} viewBox="0 0 24 24" fill={filled ? color : 'none'} stroke={color} strokeWidth={side < 20 ? 2 : 1.5} strokeLinejoin="round"><Path {...shape} /></Svg>;
  return <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: side, height: side }}>{draw(t.color.controlLine, false)}{full > 0 ? <View style={{ position: 'absolute', top: 0, left: 0, width: side * full, height: side, overflow: 'hidden' }}>{draw(t.color.data1, true)}</View> : null}</View>;
}
function One({ on, just, nth, name, checked, disabled, onPress }: { on: boolean; just: boolean; nth: number; name: string; checked: boolean; disabled: boolean; onPress: () => void }) {
  const t = useTokens();
  const seen = useFollow(on ? 1 : 0, 'moveFast', { delay: on && !t.reducedMotion ? nth * 25 : 0 });
  const size = useRef(new Animated.Value(1)).current;
  const was = useRef(just);
  useEffect(() => { if (just && !was.current && !t.reducedMotion) Animated.sequence([animate(size, 1.3, t, 'moveFast', { timed: true }), animate(size, 1, t, 'touch')]).start(); was.current = just; }, [just, size, t]);
  const side = 28;
  return (
    <Pressable accessibilityRole="radio" accessibilityLabel={name} accessibilityState={{ checked, disabled }} disabled={disabled} onPress={onPress} style={{ width: t.target, height: t.target, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ transform: [{ scale: size }] }}>
        <Star full={0} side={side} />
        <Animated.View style={{ position: 'absolute', opacity: seen, transform: t.reducedMotion ? [] : [{ scale: seen.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}><Star full={1} side={side} /></Animated.View>
      </Animated.View>
    </Pressable>
  );
}
function Given({ label, value, onChange, words = meanings, disabled = false }: RatingProps) {
  const t = useTokens();
  const tap = useTap();
  const field = useContext(FieldContext);
  return (
    <View style={{ alignSelf: 'flex-start', gap: t.space.pair, opacity: disabled ? 0.6 : 1 }}>
      <View accessibilityRole="radiogroup" accessibilityLabel={field?.label ?? label} accessibilityHint={[field?.error, field?.hint].filter(Boolean).join('. ') || undefined} style={{ flexDirection: 'row', marginHorizontal: (28 - t.target) / 2 }}>
        {words.map((word, i) => <One key={i} nth={i} on={i < (value ?? 0)} just={value === i + 1} checked={value === i + 1} name={starName(i + 1, word)} disabled={disabled} onPress={() => { tap(); onChange!(value === i + 1 ? null : i + 1); }} />)}
      </View>
      <Enter key={value ?? 0} still={value === null}><NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>{value ? words[value - 1] : 'Choose from one to five'}</NativeText></Enter>
    </View>
  );
}
function Bar({ share }: { share: number }) {
  const t = useTokens();
  const at = useFollow(share, 'move', { layout: true });
  return <View style={{ flex: 1, height: 6, overflow: 'hidden', borderRadius: t.radius.tag, backgroundColor: t.color.sunken }}><Animated.View style={{ height: 6, borderRadius: t.radius.tag, backgroundColor: t.color.data1, width: at.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'], extrapolate: 'clamp' }) }} /></View>;
}
function Shown({ label, value, count = 0, href, spread }: RatingProps) {
  const t = useTokens();
  const go = useGo();
  const average = averageOf(value, count);
  const muted = [t.text.small, { color: t.color.inkMuted, fontVariant: ['tabular-nums' as const] }];
  const said = average ? `${label}: ${average} out of 5, from ${reviews(count)}` : `${label}: ${count ? reviews(count) : 'No reviews yet'}`;
  const row = (inside: ReactNode) => <Pressable accessible accessibilityRole={href === undefined ? 'text' : 'link'} accessibilityLabel={said} disabled={href === undefined} hitSlop={t.space.group} onPress={() => go(href!)} style={({ pressed }) => ({ flexDirection: 'row', flexWrap: 'wrap', alignSelf: 'flex-start', alignItems: 'center', gap: t.space.tight, opacity: pressed ? 0.6 : 1 })}>{inside}</Pressable>;
  if (!average) return row(<NativeText style={muted}>{count ? reviews(count) : 'No reviews yet'}</NativeText>);
  if (!spread) return row(<><Star full={1} side={t.size.iconSm * t.fontScale} /><NativeText style={[t.text.strong, { color: t.color.ink, fontVariant: ['tabular-nums'] }]}>{average}</NativeText><NativeText style={muted}>{reviews(count)}</NativeText></>);
  const most = Math.max(...spread, 1);
  const small = [t.text.caption, { color: t.color.inkMuted, fontVariant: ['tabular-nums' as const] }];
  return (
    <View style={{ gap: t.space.group, width: '100%', maxWidth: 360 }}>
      {row(<><NativeText style={[t.text.figure, { color: t.color.ink }]}>{average}</NativeText><View style={{ flexDirection: 'row', gap: t.space.pair }}>{[0, 1, 2, 3, 4].map((i) => <Star key={i} full={part(Number(average), i)} side={t.size.iconSm * t.fontScale} />)}</View><NativeText style={muted}>from {reviews(count)}</NativeText></>)}
      <View accessibilityLabel="How many gave each score" style={{ gap: t.space.tight }}>
        {[5, 4, 3, 2, 1].map((n) => { const many = spread[n - 1]!; return <View key={n} accessible accessibilityLabel={`${n} ${n === 1 ? 'star' : 'stars'}: ${many}`} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.group }}><NativeText style={small}>{n}</NativeText><Bar share={many / most} /><NativeText style={[small, { minWidth: `${Math.max(...spread)}`.length * 8 * t.fontScale, textAlign: 'right' }]}>{many.toLocaleString('en-GB')}</NativeText></View>; })}
      </View>
    </View>
  );
}
export function Rating(props: RatingProps) { return props.onChange ? <Given {...props} /> : <Shown {...props} />; }
