import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Platform, ScrollView, Text as NativeText, View } from 'react-native';
import { Button } from '../button/button.native';
import { FormField } from '../form-field/form-field.native';
import { Glyph } from '../icon/icon.native';
import { Input } from '../input/input.native';
import { Modal } from '../shared/modal.native';
import { Enter, useSay, useShake } from '../shared/motion.native';
import { Boxed, Layout, Solid, useTokens } from '../shared/provider.native';
import { Text } from '../text/text.native';
import { isTyped, toType, type DialogProps } from './dialog.props';

export function Dialog({ open, onClose, title, action, detail, cancelLabel = 'Cancel', loading, error, children, typed }: DialogProps) {
  const t = useTokens();
  const stacked = t.width < t.breakpoints.medium;
  const [text, setText] = useState('');
  const [early, setEarly] = useState(false);
  const [x, shake] = useShake();
  const waits = typed !== undefined && !isTyped(typed, text);
  useEffect(() => { if (open) { setText(''); setEarly(false); } }, [open]);
  useSay(early && waits ? `Type ${typed} first` : '');
  // Pressed too early it does not pretend to be broken. It says what is still to be typed.
  const press = () => { if (waits) { setEarly(true); shake(); } else action.onPress(); };
  // Android announces the live region below by itself.
  useEffect(() => { if (open && error && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(error); }, [open, error]);
  const cancel = <Button key="cancel" label={cancelLabel} variant="secondary" size={stacked ? 'lg' : 'md'} disabled={loading} onPress={onClose} fullWidth={stacked} />;
  const go = <Button key="action" label={action.label} variant={action.variant ?? 'primary'} size={stacked ? 'lg' : 'md'} loading={loading} onPress={press} fullWidth={stacked} />;
  return (
    <Modal open={open} side="center" label={title} {...(loading ? { locked: true } : {})} onClose={onClose}>
      <ScrollView keyboardShouldPersistTaps="handled" style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={{ gap: t.space.block, padding: t.space.inset, paddingBottom: t.space.pair }}>
        <View style={{ gap: t.space.pair }}>
          <Text kind="heading" level={2}>{title}</Text>
          {detail ? <Text kind="small">{detail}</Text> : null}
        </View>
        {typed !== undefined ? (
          <Boxed.Provider value>
            <Layout.Provider value={{ row: false, stretch: true }}>
              <Animated.View style={{ transform: [{ translateX: x }] }}>
                <FormField label={toType(typed, action.label)} {...(early && waits ? { error: `Type ${typed} first` } : {})}>
                  <Input value={text} onChange={(to) => { setText(to); setEarly(false); }} disabled={!!loading} onSubmit={press} />
                </FormField>
                {waits ? null : <View pointerEvents="none" style={{ position: 'absolute', right: t.space.group, bottom: 0, height: Math.max(t.size.controlLg, t.target), justifyContent: 'center' }}><Enter as="pop"><Glyph name="check" color={t.color.positive} /></Enter></View>}
              </Animated.View>
            </Layout.Provider>
          </Boxed.Provider>
        ) : null}
        {children ? <Boxed.Provider value><Layout.Provider value={{ row: false, stretch: true }}><View>{children}</View></Layout.Provider></Boxed.Provider> : null}
      </ScrollView>
      <View style={{ gap: t.space.group, padding: t.space.inset, paddingTop: t.space.group }}>
        {error ? (
          <View accessibilityRole="alert" accessibilityLiveRegion="assertive" style={{ flexDirection: 'row', gap: t.space.related }}>
            <Glyph name="error" color={t.color.negative} />
            <NativeText style={[t.text.small, { color: t.color.negative, flexShrink: 1 }]}>{error}</NativeText>
          </View>
        ) : null}
        <Solid.Provider value={waits ? { fill: t.color.sunken, words: t.color.inkMuted } : { fill: t.color.negative, words: t.color.canvas }}>
          <Layout.Provider value={{ row: !stacked, stretch: stacked }}>
            <View style={stacked ? { gap: t.space.related } : { flexDirection: 'row', justifyContent: 'flex-end', gap: t.space.group }}>{stacked ? [go, cancel] : [cancel, go]}</View>
          </Layout.Provider>
        </Solid.Provider>
      </View>
    </Modal>
  );
}
