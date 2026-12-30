import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Animated, Keyboard, Modal, Platform, Pressable, StyleSheet, Text as NativeText, View, useWindowDimensions } from 'react-native';
import { Button } from '../button/button.native';
import { Face } from '../button/face.native';
import { FormField } from '../form-field/form-field.native';
import { IconButton } from '../icon-button/icon-button.native';
import { Glyph } from '../icon/icon.native';
import { Input } from '../input/input.native';
import { animate, ease, Press, useFollow } from '../shared/motion.native';
import { Layout, useTokens } from '../shared/provider.native';
import { Ring } from '../shared/ring.native';
import { hitSlop } from '../shared/theme.native';
import type { FeedbackButtonProps } from './feedback-button.props';
import { useFeedback } from './use-feedback';

interface Spot { x: number; y: number; width: number; height: number }

export function FeedbackButton({ label, question, onSend, answers, thanks = 'Thank you', opens = 'down' }: FeedbackButtonProps) {
  const it = useFeedback({ onSend, ...(answers ? { answers } : {}) });
  const button = useRef<ComponentRef<typeof View>>(null);
  const [at, setAt] = useState<Spot>();
  useEffect(() => { if (it.sent) AccessibilityInfo.announceForAccessibility(thanks); else if (it.failed) AccessibilityInfo.announceForAccessibility(it.failed); }, [it.sent, it.failed, thanks]);
  const show = () => button.current?.measureInWindow((x, y, width, height) => { setAt({ x, y, width, height }); it.show(); });
  return (
    <>
      <Face label={label} variant="secondary" box={button} press={show} more={{ accessibilityState: { expanded: it.open } }} {...(at ? { style: { opacity: 0 } } : {})} />
      {at ? <Panel {...{ it, at, label, question, thanks, opens }} {...(answers ? { answers } : {})} onGone={() => setAt(undefined)} /> : null}
    </>
  );
}

type Inside = Pick<FeedbackButtonProps, 'label' | 'question' | 'answers'> & { it: ReturnType<typeof useFeedback>; at: Spot; thanks: string; opens: 'up' | 'down'; onGone: () => void };
/** The button, grown from the corner it stands in. It rises when the keyboard would cover it. */
function Panel({ it, at, label, question, answers, thanks, opens, onGone }: Inside) {
  const t = useTokens();
  const screen = useWindowDimensions();
  const [tall, setTall] = useState(0);
  const [keyboard, setKeyboard] = useState(0);
  const come = useRef(new Animated.Value(0)).current;
  const shown = useRef(new Animated.Value(0)).current;
  const gone = useRef(onGone);
  gone.current = onGone;
  const ready = tall > 0;
  useEffect(() => {
    if (!ready) return;
    const run = Animated.parallel([animate(come, it.open ? 1 : 0, t, t.reducedMotion ? 'effect' : it.open ? 'enter' : 'leave', { layout: true, timed: true }), animate(shown, it.open ? 1 : 0, t, it.open ? 'effect' : 'effectFast', { layout: true, delay: it.open ? 90 : 0 })]);
    run.start(({ finished }) => { if (finished && !it.open) gone.current(); });
    return () => run.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only opening and closing move it
  }, [it.open, ready]);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const subs = [Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', (e) => setKeyboard(e.endCoordinates.height)), Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboard(0))];
    return () => subs.forEach((s) => s.remove());
  }, []);
  // What is inside changes height by itself, so the edge moves with it.
  const parts = `${it.sent} ${it.writes} ${it.failed} ${it.missing}`;
  const before = useRef(parts);
  if (before.current !== parts) { before.current = parts; ease(t); }
  const margin = t.space.group;
  const wide = Math.min(20 * t.space.group, screen.width - 2 * margin);
  const left = Math.max(margin, Math.min(at.x + at.width / 2 > screen.width / 2 ? at.x + at.width - wide : at.x, screen.width - margin - wide));
  const top = opens === 'up' ? at.y + at.height - tall : at.y;
  const over = keyboard ? Math.max(0, top + tall + margin - (screen.height - keyboard)) : Math.max(0, top + tall + margin - screen.height);
  const up = useFollow(-over, 'moveFast', { layout: true });
  const still = t.reducedMotion;
  const between = (a: number, b: number) => (still ? b : come.interpolate({ inputRange: [0, 1], outputRange: [a, b] }));
  const words = [t.text.strong, { color: t.color.ink, flexShrink: 1 }];
  return (
    <Modal transparent visible animationType="none" onRequestClose={it.close} statusBarTranslucent>
      <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={it.close} />
      <Animated.View
        accessibilityViewIsModal role="group" accessibilityLabel={label} onAccessibilityEscape={it.close}
        style={{ position: 'absolute', overflow: 'hidden', left: between(at.x, left), top: between(at.y, top), width: between(at.width, wide), height: ready ? between(at.height, tall) : at.height, borderWidth: t.border.card, borderColor: t.color.line, borderRadius: t.radius.card, backgroundColor: t.color.surface, boxShadow: t.shadow.overlay, opacity: still ? come : 1, transform: [{ translateY: up }] }}
      >
        <Animated.View onLayout={(e) => setTall(Math.ceil(e.nativeEvent.layout.height) + 2 * t.border.card)} style={{ position: 'absolute', top: 0, left: 0, width: wide - 2 * t.border.card, paddingTop: t.space.tight, paddingBottom: t.space.group, paddingHorizontal: t.space.group, opacity: shown }}>
          <Layout.Provider value={{ row: false, stretch: true }}>
            {it.sent ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.related, minHeight: t.size.controlSm, paddingTop: t.space.tight }}><Ring result="done" /><NativeText style={words}>{thanks}</NativeText></View> : (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.space.related }}><NativeText accessibilityRole="header" style={words}>{label}</NativeText><Layout.Provider value={{ row: true, stretch: false }}><IconButton icon="close" label="Close" size="sm" disabled={it.busy} onPress={it.close} /></Layout.Provider></View>
                {answers?.length ? (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space.tight, paddingTop: t.space.tight }}>
                    {answers.map((a) => {
                      const on = a.value === it.answer;
                      return <Press key={a.value} accessibilityRole="button" accessibilityLabel={a.label} accessibilityState={{ selected: on }} disabled={it.busy} hitSlop={hitSlop(t, t.size.controlMd)} onPress={() => it.choose(a.value)} style={{ minHeight: t.size.controlMd, justifyContent: 'center', paddingHorizontal: t.space.group, borderRadius: t.radius.button, backgroundColor: on ? t.color.action : t.color.sunken }}><NativeText style={[t.text.button, { color: on ? t.color.onAction : t.color.ink }]}>{a.label}</NativeText></Press>;
                    })}
                  </View>
                ) : null}
                {it.writes ? (
                  <View style={{ gap: t.space.group, paddingTop: t.space.group }}>
                    <FormField label={question} {...(it.missing ? { error: it.missing } : {})}><Input lines={3} value={it.text} onChange={it.setText} readOnly={it.busy} /></FormField>
                    {it.failed ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight }}><Glyph name="warning" size="sm" color={t.color.negative} /><NativeText style={[t.text.small, { color: t.color.negative, flexShrink: 1 }]}>{it.failed}</NativeText></View> : null}
                    <Button label="Send" fullWidth loading={it.busy} onPress={() => { void it.send(); }} />
                  </View>
                ) : null}
              </>
            )}
          </Layout.Provider>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
