import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { animate } from './motion.native';
import { Layout, useTokens } from './provider.native';

/**
 * A panel from the bottom of the screen. Pressing outside it, or the system's back gesture, closes it.
 * Leave it mounted and change visible, so it can slide away. onGone says when it has: iOS cannot open one modal while another is closing.
 */
export function Popup({ label, visible = true, onClose, onGone, children }: { label: string; visible?: boolean; onClose: () => void; onGone?: () => void; children: ReactNode }) {
  const t = useTokens();
  const [here, setHere] = useState(visible);
  if (visible && !here) setHere(true);
  const come = useRef(new Animated.Value(0)).current;
  const { height } = useWindowDimensions();
  // What it showed stays while it leaves.
  const last = useRef(children);
  useEffect(() => { if (visible) last.current = children; });
  useEffect(() => {
    const move = animate(come, visible ? 1 : 0, t, t.reducedMotion ? 'effect' : visible ? 'enter' : 'leave');
    move.start(({ finished }) => { if (finished && !visible) setHere(false); });
    return () => move.stop();
  }, [visible, come, t.reducedMotion, t.motion]);
  return (
    <Modal transparent visible={here} onDismiss={onGone} animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingTop: t.space.section }}>
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: come.interpolate({ inputRange: [0, 1], outputRange: [0, 0.7] }) }]}><Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={{ flex: 1, backgroundColor: t.color.canvas }} /></Animated.View>
        <Animated.View
          accessibilityViewIsModal
          accessibilityLabel={label}
          onAccessibilityEscape={onClose}
          // The space at the bottom clears the home indicator.
          style={{ flexShrink: 1, width: '100%', maxWidth: t.breakpoints.medium, paddingBottom: t.space.section, borderWidth: t.border.card, borderBottomWidth: 0, borderColor: t.color.line, borderTopLeftRadius: t.radius.sheet, borderTopRightRadius: t.radius.sheet, backgroundColor: t.color.surface, boxShadow: t.shadow.overlay, opacity: t.reducedMotion ? come : 1, transform: t.reducedMotion ? [] : [{ translateY: come.interpolate({ inputRange: [0, 1], outputRange: [height * 0.6, 0] }) }] }}
        >
          <Layout.Provider value={{ row: false, stretch: true }}>{visible ? children : last.current}</Layout.Provider>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** Runs what was chosen once the panel has gone. iOS cannot open a Dialog before that. The timer is there in case it never says so. */
export function useAfter() {
  const next = useRef<{ run: () => void; timer: ReturnType<typeof setTimeout> }>(undefined);
  const flush = () => { const n = next.current; next.current = undefined; if (n) { clearTimeout(n.timer); n.run(); } };
  useEffect(() => () => clearTimeout(next.current?.timer), []);
  const after = (run: () => void) => { if (Platform.OS === 'ios') next.current = { run, timer: setTimeout(flush, 600) }; else run(); };
  return [after, flush] as const;
}
