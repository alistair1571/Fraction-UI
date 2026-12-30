import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, ActivityIndicator, Animated, Easing, Modal, Pressable, StyleSheet, Text as NativeText, View, useWindowDimensions } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { animate } from '../shared/motion.native';
import { usePan } from '../shared/pan.native';
import { Layout, useTokens } from '../shared/provider.native';
import { answerOf, askFor, holdFor, keepFor, slidTo, type Confirming } from './button.props';
import { Burst } from './burst.native';
import { Face, type FaceProps } from './face.native';
import { usePress } from './use-press';

interface Spot { x: number; y: number; width: number; height: number }

/** The button, opened sideways into its question. It is drawn above the screen, so a row that clips does not cut it off. */
function Question({ at, open, question, answer, about, danger, busy, onYes, onClose, onGone }: { at: Spot; open: boolean; question: string; answer: string; about: string | undefined; danger: boolean; busy: boolean; onYes: () => void; onClose: () => void; onGone: () => void }) {
  const t = useTokens();
  const { width: screen } = useWindowDimensions();
  const [wide, setWide] = useState(0);
  const come = useRef(new Animated.Value(0)).current;
  const shown = useRef(new Animated.Value(0)).current;
  const most = screen - 2 * t.space.group;
  const full = Math.min(most, wide || most);
  useEffect(() => {
    const how = open ? 'enter' : 'leave';
    const run = Animated.parallel([animate(come, open ? 1 : 0, t, how, { layout: true, timed: true }), animate(shown, open ? 1 : 0, t, open ? 'effect' : 'effectFast', { layout: true, delay: open ? 90 : 0 })]);
    run.start(({ finished }) => { if (finished && !open) onGone(); });
    return () => run.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only opening and closing move it
  }, [open]);
  const last = useRef(onClose);
  last.current = onClose;
  useEffect(() => { if (busy || !open) return; const timer = setTimeout(() => last.current(), askFor); return () => clearTimeout(timer); }, [busy, open]);
  const tall = Math.max(at.height, t.size.controlLg);
  const end = at.x + at.width / 2 > screen / 2;
  // It keeps the edge it stands at, unless that takes it off the screen.
  const right = Math.max(t.space.group, Math.min(screen - full - t.space.group, screen - at.x - at.width));
  const left = Math.max(t.space.group, Math.min(at.x, screen - full - t.space.group));
  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={onClose} />
      <Animated.View
        accessibilityViewIsModal
        role="group"
        accessibilityLabel={question}
        onAccessibilityEscape={onClose}
        style={{ position: 'absolute', top: at.y + at.height / 2 - tall / 2, ...(end ? { right } : { left }), minHeight: tall, overflow: 'hidden', alignItems: end ? 'flex-end' : 'flex-start', justifyContent: 'center', borderRadius: t.radius.button, backgroundColor: t.color.sunken, opacity: t.reducedMotion ? come : 1, width: t.reducedMotion ? full : come.interpolate({ inputRange: [0, 1], outputRange: [at.width, full] }) }}
      >
        <Animated.View onLayout={(e) => { const w = Math.ceil(e.nativeEvent.layout.width); if (!wide && w) setWide(w); }} style={{ maxWidth: most, flexDirection: 'row', alignItems: 'center', gap: t.space.tight, paddingVertical: t.space.pair, paddingLeft: t.space.group, paddingRight: t.space.tight, opacity: shown }}>
          <NativeText style={[t.text.strong, { color: t.color.ink, flexShrink: 1, marginRight: t.space.tight }]}>{question}</NativeText>
          <Layout.Provider value={{ row: true, stretch: false }}>
            <Face label={answer} {...(about ? { about } : {})} size="sm" variant={danger ? 'danger' : 'primary'} {...(danger ? { fill: t.color.surface } : {})} busy={busy} press={onYes} />
            <Face label="Cancel" size="sm" variant="secondary" fill={t.color.surface} disabled={busy} press={onClose} />
          </Layout.Provider>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

/** A Button that needs more than one press. Whatever the way in, a screen reader and a keyboard get the question. */
export function Asks({ onPress, confirm, question, ...rest }: Confirming) {
  const { press, busy, done } = usePress(onPress);
  const button = useRef<ComponentRef<typeof View>>(null);
  const [at, setAt] = useState<Spot>();
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState(false);
  useEffect(() => { if (asked && !busy) { setAsked(false); setOpen(false); } }, [asked, busy]);
  const ask = () => {
    if (rest.disabled || rest.loading || busy) return;
    button.current?.measureInWindow((x, y, width, height) => { setAt({ x, y, width, height }); setOpen(true); AccessibilityInfo.announceForAccessibility(question); });
  };
  const face = { ...rest, busy: busy && !at, worked: done, box: button, press, ask, ...(at ? { style: { opacity: 0 } } : {}) };
  return (
    <>
      {confirm === 'slide' ? <Slides {...face} /> : confirm === 'hold' ? <Holds {...face} /> : <Face {...face} press={ask} more={{ accessibilityState: { expanded: open, disabled: !!rest.disabled, busy: !!busy } }} />}
      {at ? <Question at={at} open={open} question={question} answer={answerOf(rest.label)} about={rest.about} danger={rest.variant === 'danger' || (confirm === 'ask' && rest.variant !== 'primary')} busy={busy} onYes={() => { setAsked(true); press(); }} onClose={() => { if (!busy) setOpen(false); }} onGone={() => setAt(undefined)} /> : null}
    </>
  );
}

type Way = FaceProps & { press: () => void; ask: () => void };
/** What a screen reader does in place of holding or sliding. */
const activate = (ask: () => void) => ({ accessibilityActions: [{ name: 'activate' }], onAccessibilityAction: ask, onAccessibilityTap: ask });

function Holds({ press, ask, ...rest }: Way) {
  const t = useTokens();
  const at = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const down = useRef(false);
  const touched = useRef(false);
  const [keep, setKeep] = useState(false);
  const [wide, setWide] = useState(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const back = () => { if (t.reducedMotion) at.setValue(0); else Animated.timing(at, { toValue: 0, duration: t.motion.leave.ms, useNativeDriver: false }).start(); };
  const start = () => {
    clearTimeout(timer.current);
    down.current = true;
    touched.current = true;
    at.setValue(0);
    // The person's own movement, so it is there with reduced motion too.
    Animated.timing(at, { toValue: 1, duration: holdFor, easing: Easing.linear, useNativeDriver: false }).start();
    timer.current = setTimeout(() => { down.current = false; setKeep(false); press(); timer.current = setTimeout(back, 400); }, holdFor);
  };
  const stop = () => {
    if (!down.current) return;
    down.current = false;
    clearTimeout(timer.current);
    back();
    setKeep(true);
    timer.current = setTimeout(() => setKeep(false), keepFor);
  };
  const label = keep ? 'Keep holding' : rest.label;
  const fill = rest.variant === 'danger' ? t.color.negative : t.color.ink;
  return (
    <Face
      {...rest}
      label={label}
      style={[rest.style, { overflow: 'hidden' }, keep && wide ? { minWidth: wide } : null]}
      more={{
        ...activate(ask), accessibilityLabel: rest.about ? `${rest.label}, ${rest.about}` : rest.label, onPressIn: start, onPressOut: stop,
        // A keyboard presses without a finger going down first.
        onPress: () => { if (!touched.current) ask(); touched.current = false; }, onLongPress: () => {}, onLayout: (e) => { if (!keep) setWide(e.nativeEvent.layout.width); },
      }}
      over={(words) => (
        <Animated.View pointerEvents="none" aria-hidden style={{ position: 'absolute', left: 0, top: 0, bottom: 0, overflow: 'hidden', backgroundColor: fill, width: at.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }}>
          <View style={{ width: wide, flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: t.space.related }}>{words(t.color.surface)}</View>
        </Animated.View>
      )}
    />
  );
}

function Slides({ press, ask, label, about, variant = 'primary', loading: waiting, doneLabel, celebrate, disabled, fullWidth, busy, worked, box, style }: Way) {
  const t = useTokens();
  const x = useRef(new Animated.Value(0)).current;
  const gone = useRef(0);
  const [wide, setWide] = useState(0);
  const loading = waiting || busy;
  const done = worked && !!doneLabel;
  const off = !!(disabled || loading || done);
  useEffect(() => { if (done) AccessibilityInfo.announceForAccessibility(doneLabel); }, [done, doneLabel]);
  const knob = t.size.controlLg * 1.2;
  const far = Math.max(1, wide - knob - 2 * t.space.tight);
  const settle = (to: number, how: 'touch' | 'move' | 'moveFast', velocity?: number) => { gone.current = to; animate(x, to, t, how, velocity === undefined ? {} : { velocity }).start(); };
  const was = useRef(false);
  const away = !!(loading || done);
  // Once it is over it goes home, ready for another time.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- only the end of the work sends it home
  useEffect(() => { if (was.current && !away) settle(0, 'move'); was.current = away; }, [away]);
  const pan = usePan({
    starts: !off, takes: () => !off, keeps: () => true,
    move: (_, g) => { gone.current = Math.max(0, Math.min(far, g.dx)); x.setValue(gone.current); },
    up: (_, g) => {
      if (gone.current < far * slidTo) { settle(0, 'touch', g.vx * 1000); return; }
      settle(far, 'moveFast');
      press();
      setTimeout(() => { if (!was.current) settle(0, 'move'); }, 400);
    },
    cancel: () => settle(0, 'touch'),
  });
  const onKnob = variant === 'danger' ? t.color.surface : t.color.onAction;
  const words = [t.text.button, { color: disabled ? t.color.inkMuted : t.color.ink, textAlign: 'center' as const }];
  return (
    <View ref={box} onLayout={(e) => setWide(e.nativeEvent.layout.width)} style={[{ minHeight: t.size.controlLg + 2 * t.space.tight, minWidth: 6 * t.size.controlLg, justifyContent: 'center', padding: t.space.tight, borderRadius: t.radius.buttonLg, backgroundColor: t.color.sunken }, fullWidth ? { alignSelf: 'stretch' } : { alignSelf: 'flex-start' }, style]}>
      <Animated.Text aria-hidden accessible={false} importantForAccessibility="no" style={[words, { paddingLeft: knob, opacity: done ? 0 : x.interpolate({ inputRange: [0, far * 0.62], outputRange: [1, 0], extrapolate: 'clamp' }) }]}>{label}</Animated.Text>
      {done ? <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}><NativeText style={words}>{doneLabel}</NativeText>{celebrate ? <Burst /> : null}</View> : null}
      <Animated.View
        {...pan} {...activate(ask)}
        accessible accessibilityRole="button" accessibilityLabel={about ? `${answerOf(label)}, ${about}` : answerOf(label)} accessibilityState={{ disabled: !!disabled, busy: !!loading }}
        style={{ position: 'absolute', left: t.space.tight, top: t.space.tight, width: knob, height: t.size.controlLg, alignItems: 'center', justifyContent: 'center', borderRadius: t.radius.button, backgroundColor: disabled ? 'transparent' : variant === 'danger' ? t.color.negative : t.color.action, transform: [{ translateX: x }] }}
      >
        {loading ? <ActivityIndicator size="small" color={onKnob} /> : <Glyph pressed name={done ? 'check' : 'forward'} color={disabled ? t.color.inkMuted : onKnob} />}
      </Animated.View>
    </View>
  );
}
