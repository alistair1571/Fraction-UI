import { useContext, useRef, useState, type ComponentRef } from 'react';
import { Animated, Pressable, Text as NativeText, TextInput, View } from 'react-native';
import { FieldContext } from '../form-field/field-context';
import { Glyph } from '../icon/icon.native';
import { Box, Typed } from '../shared/box.native';
import { Fold } from '../shared/fold.native';
import { Press, useFollow, useSay, useShake } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { Roll } from '../shared/roll.native';
import { hitSlop } from '../shared/theme.native';
import { allOf, type NumberFieldProps } from './number-field.props';
import { useNumber } from './use-number';

export function NumberField(props: NumberFieldProps) {
  const { value, max, unit, size = 'lg', label, add, saving = false, disabled } = props;
  const t = useTokens();
  const field = useContext(FieldContext);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const finger = useRef(false);
  // It cannot go further, and it shows so.
  const [x, shake] = useShake();
  const number = useNumber(props, shake);
  const full = add !== undefined && number.high && max !== undefined;
  useSay(full ? allOf(max) : number.said);
  const some = add === undefined || value !== 0;
  const last = add !== undefined && value === 1;
  const at = useFollow(some ? 1 : 0, t.reducedMotion ? 'effect' : 'moveFast');
  const line = useFollow(saving ? 1 : 0, 'effect');
  if (!field && !label) console.error('NumberField needs a FormField around it, or a label.');
  const name = field?.label ?? label ?? '';
  const height = size === 'sm' ? t.size.controlSm : Math.max(t.size.controlLg, t.target);
  const { lineHeight: _, ...body } = t.text.body;
  const color = disabled ? t.color.inkMuted : t.color.ink;
  const button = (n: 1 | -1) => {
    const off = disabled || (n > 0 ? number.high : number.low);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={n < 0 && last ? `Take out ${name}` : `${n > 0 ? 'More' : 'Fewer'}, ${name}`}
        accessibilityState={{ disabled: !!off }}
        disabled={off}
        hitSlop={{ top: hitSlop(t, height), bottom: hitSlop(t, height), left: hitSlop(t, height), right: hitSlop(t, height) }}
        onPressIn={() => { finger.current = true; number.start(n); }}
        onPressOut={number.stop}
        // A press without a finger: a screen reader.
        onPress={() => { if (!finger.current) { number.by(n); number.stop(); } finger.current = false; }}
        style={({ pressed }) => ({ alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', minWidth: height, backgroundColor: pressed ? t.color.sunken : 'transparent' })}
      >
        <Glyph name={n > 0 ? 'add' : last ? 'delete' : 'remove'} color={off ? t.color.inkMuted : t.color.ink} />
      </Pressable>
    );
  };
  const width = Math.max(2, String(max ?? 99).length, number.text.length) * (t.text.body.fontSize ?? 0) * t.fontScale * 0.68;
  const rolls = !focused && value !== null;
  const whole = (
    <Box hug lit={focused} off={disabled} small={size === 'sm'} onPress={() => input.current?.focus()}>
      {button(-1)}
      <Animated.View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: t.space.tight, transform: [{ translateX: x }] }}>
        <View style={{ minWidth: width, justifyContent: 'center' }}>
          <Typed inputRef={input} label={[name, unit].filter(Boolean).join(', ')} off={disabled} keyboardType={(props.step ?? 1) % 1 ? 'decimal-pad' : 'number-pad'} value={number.text} selectTextOnFocus onChangeText={number.type} onFocus={() => setFocused(true)} onBlur={() => { setFocused(false); number.leave(); }} style={{ flex: 0, width, textAlign: 'center', fontVariant: ['tabular-nums'], paddingVertical: 0, ...(rolls ? { opacity: 0 } : {}) }} />
          {/* What is seen, so that the digits can roll. The field's own text is under it, and shows while people type. */}
          {rolls && <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: 0, right: 0, alignItems: 'center' }}><Roll text={number.text} value={value} style={[body, { color }]} /></View>}
        </View>
        {unit ? <NativeText accessible={false} style={[t.text.body, { color: t.color.inkMuted }]}>{unit}</NativeText> : null}
      </Animated.View>
      {button(1)}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: t.space.group, right: t.space.group, bottom: 0, height: t.border.focus, backgroundColor: t.color.inkMuted, opacity: line }} />
    </Box>
  );
  if (add === undefined) return whole;
  const wide = 3 * height + t.space.related;
  return (
    <View style={{ width: wide, maxWidth: '100%' }}>
      <View style={{ minHeight: height }}>
        <Animated.View pointerEvents={some ? 'none' : 'auto'} aria-hidden={some} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: at.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }}>
          <Press accessibilityRole="button" accessibilityLabel={`${add} ${name}`} accessibilityState={{ disabled: !!disabled }} disabled={disabled || some} hitSlop={hitSlop(t, height)} onPress={() => number.by(1)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: t.radius.control, backgroundColor: t.color.action, ...(disabled ? { opacity: 0.5 } : {}) }}>
            <NativeText style={[t.text.button, { color: t.color.onAction }]}>{add}</NativeText>
          </Press>
        </Animated.View>
        <Animated.View pointerEvents={some ? 'auto' : 'none'} aria-hidden={!some} style={{ alignItems: 'center', opacity: at, transform: t.reducedMotion ? [] : [{ scaleX: at.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}>{whole}</Animated.View>
      </View>
      <Fold open={full}><NativeText accessible={false} style={[t.text.caption, { color: t.color.inkMuted, textAlign: 'center', paddingTop: t.space.pair }]}>{allOf(max ?? 0)}</NativeText></Fold>
    </View>
  );
}
