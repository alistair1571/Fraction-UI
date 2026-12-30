import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable } from 'react-native';
import { animate, useFollow } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { hitSlop, mixed } from '../shared/theme.native';
import type { SwitchProps } from './switch.props';

export function Switch({ label, value, onChange, saving, disabled }: SwitchProps) {
  const t = useTokens();
  const at = useRef(new Animated.Value(value ? 1 : 0)).current;
  useEffect(() => {
    const move = animate(at, value ? 1 : 0, t, 'touch', { layout: true });
    move.start();
    return () => move.stop();
  }, [at, value, t.reducedMotion, t.motion]);
  const knob = t.size.iconMd * 1.25;
  const height = knob + 2 * t.space.pair;
  const width = 2 * knob + 2 * t.space.pair;
  // Under a finger the knob stretches towards where it will go.
  const [pressed, setPressed] = useState(false);
  const reach = useFollow(pressed && !saving ? knob / 4 : 0, 'touch', { layout: true });
  const pad = (height - knob) / 2 - t.border.control;
  const off = mixed(t.color.inkMuted, t.color.surface, 0.8);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled: !!disabled, busy: !!saving }}
      disabled={disabled}
      hitSlop={{ top: hitSlop(t, height), bottom: hitSlop(t, height), left: hitSlop(t, width), right: hitSlop(t, width) }}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={() => { if (!saving) onChange(!value); }}
      style={{ width, height, flexShrink: 0, justifyContent: 'center', paddingHorizontal: pad, borderWidth: t.border.control, borderRadius: height, borderColor: disabled ? t.color.controlLine : value ? t.color.action : off, backgroundColor: disabled ? t.color.sunken : value ? t.color.action : off }}
    >
      <Animated.View style={{ width: Animated.add(knob, reach), height: knob, borderRadius: knob, backgroundColor: disabled ? t.color.inkMuted : value ? t.color.onAction : t.color.surface, boxShadow: disabled ? undefined : t.shadow.control, transform: [{ translateX: at.interpolate({ inputRange: [0, 1], outputRange: [0, width - height] }) }, { translateX: value ? Animated.multiply(reach, -1) : 0 }] }} />
    </Pressable>
  );
}
