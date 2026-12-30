import { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, Text as NativeText, View } from 'react-native';
import { Button } from '../button/button.native';
import { face, named } from '../count-badge/count-badge.props';
import { Glyph } from '../icon/icon.native';
import { Popup, useAfter } from '../shared/popup.native';
import { Enter, Press, useMoved } from '../shared/motion.native';
import { Boxed, Solid, useHug, useTokens } from '../shared/provider.native';
import { Roll } from '../shared/roll.native';
import { Shut } from '../shared/shut';
import { controlSize, hitSlop } from '../shared/theme.native';
import { Text } from '../text/text.native';
import type { PopoverProps } from './popover.props';

export function Popover({ label, about, icon, size = 'md', count, title, detail, action, children }: PopoverProps) {
  const t = useTokens();
  const hug = useHug();
  const [open, setOpen] = useState(false);
  const [after, flush] = useAfter();
  const close = () => setOpen(false);
  const side = controlSize(t, size);
  const own = about ? `${label}, ${about}` : label;
  const waiting = icon && count && count.count > 0 ? count : undefined;
  const name = waiting ? named(own, waiting.count, waiting.label) : own;
  const any = !!waiting;
  const moved = useMoved(any);
  const swing = useRef(new Animated.Value(0)).current;
  const had = useRef(any);
  // The bell gives one small swing for the first new one.
  useEffect(() => {
    if (any && !had.current && !t.reducedMotion) Animated.sequence([12, -10, 6, -3, 0].map((toValue) => Animated.timing(swing, { toValue, duration: t.motion.step * 3, useNativeDriver: true }))).start();
    had.current = any;
  }, [any, swing, t.reducedMotion, t.motion]);
  return (
    <>
      <Press
        accessibilityRole="button"
        accessibilityLabel={name}
        accessibilityState={{ expanded: open }}
        hitSlop={hitSlop(t, side)}
        onPress={() => setOpen(true)}
        style={[
          { minHeight: side, minWidth: side, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: t.space.related, borderRadius: size === 'lg' ? t.radius.buttonLg : t.radius.button, backgroundColor: icon && !open ? 'transparent' : t.color.sunken },
          !icon && { paddingHorizontal: size === 'lg' ? t.space.inset : t.space.group },
          hug,
        ]}
      >
        {icon ? (
          <View>
            <Animated.View style={{ transform: [{ rotate: swing.interpolate({ inputRange: [-90, 90], outputRange: ['-90deg', '90deg'] }) }] }}><Glyph name={icon} color={t.color.ink} /></Animated.View>
            {waiting ? (
              <View style={{ position: 'absolute', bottom: '40%', left: '50%' }}>
                <Enter as="pop" still={!moved}>
                  <View style={{ minWidth: t.size.iconMd * t.fontScale, alignItems: 'center', paddingHorizontal: t.space.pair * 2, borderRadius: t.size.iconMd, backgroundColor: t.color.action, boxShadow: `0 0 0 ${t.border.focus}px ${t.color.surface}` }}>
                    <Roll text={face(waiting.count)} value={waiting.count} style={[t.text.micro, { color: t.color.onAction }]} />
                  </View>
                </Enter>
              </View>
            ) : null}
          </View>
        ) : <NativeText style={[t.text.button, { color: t.color.ink, flexShrink: 1 }]}>{label}</NativeText>}
        {!icon && !action ? <Glyph name="expand" color={t.color.ink} /> : null}
      </Press>
      <Popup label={title ?? name} visible={open} onClose={close} onGone={flush}>
        <ScrollView keyboardShouldPersistTaps="handled" style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={{ gap: t.space.group, padding: t.space.inset, paddingBottom: t.space.related }}>
          {title || detail ? (
            <View style={{ gap: t.space.pair }}>
              {title ? <Text kind="heading" level={2}>{title}</Text> : null}
              {detail ? <Text kind="small">{detail}</Text> : null}
            </View>
          ) : null}
          <Shut.Provider value={close}><Boxed.Provider value>{children}</Boxed.Provider></Shut.Provider>
          {action ? (
            <Solid.Provider value={{ fill: t.color.negative, words: t.color.canvas }}>
              <View style={{ flexDirection: 'row', gap: t.space.related, marginTop: t.space.tight }}>
                <View style={{ flex: 1 }}><Button label="Cancel" variant="secondary" size="lg" fullWidth onPress={close} /></View>
                <View style={{ flex: 1 }}><Button label={action.label} variant={action.variant ?? 'primary'} size="lg" fullWidth onPress={() => { close(); after(action.onPress); }} /></View>
              </View>
            </Solid.Provider>
          ) : null}
        </ScrollView>
      </Popup>
    </>
  );
}
