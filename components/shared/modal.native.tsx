import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Modal as NativeModal, Platform, Pressable, StyleSheet, type ViewStyle } from 'react-native';
import { animate } from './motion.native';
import { useDark, useTokens } from './provider.native';

/**
 * Covers the screen until it is answered. center is a small panel in the middle.
 * edge comes from the bottom on a phone, and from the right where there is room.
 */
export function Modal({ open, side, label, locked, back, onTall, onClose, children }: { open: boolean; side: 'center' | 'edge'; label: string; locked?: boolean; /** From 0 to 1, how far another panel has set this one back. */ back?: Animated.Value; onTall?: (height: number) => void; onClose: () => void; children: ReactNode }) {
  const t = useTokens();
  const dark = useDark();
  const wide = t.width >= t.breakpoints.medium;
  const come = useRef(new Animated.Value(0)).current;
  // What it showed stays while it leaves, even if the screen has already dropped it.
  const [here, setHere] = useState(open);
  if (open && !here) setHere(true);
  const last = useRef(children);
  useEffect(() => { if (open) last.current = children; });
  const still = t.reducedMotion;
  const middle = side === 'center';
  useEffect(() => {
    const move = animate(come, open ? 1 : 0, t, still ? 'effect' : open ? 'enter' : 'leave', { layout: true });
    move.start(({ finished }) => { if (finished && !open) setHere(false); });
    return () => move.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a turn of the phone does not start it again
  }, [open, still, come]);
  const close = () => { if (!locked) onClose(); };
  const away = come.interpolate({ inputRange: [0, 1], outputRange: ['100%', '0%'] });
  const panel: ViewStyle = side === 'center'
    ? { width: '100%', maxWidth: 11 * t.size.controlLg, maxHeight: '100%', borderWidth: t.border.card, borderRadius: t.radius.sheet }
    : wide ? { width: 12 * t.size.controlLg, height: '100%', borderLeftWidth: t.border.card }
    : { width: '100%', maxHeight: '90%', borderTopWidth: t.border.card, borderTopLeftRadius: t.radius.sheet, borderTopRightRadius: t.radius.sheet };
  return (
    <NativeModal transparent visible={here} animationType="none" onRequestClose={close} statusBarTranslucent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[{ flex: 1 }, side === 'center' ? { alignItems: 'center', justifyContent: 'center', padding: t.space.inset } : { alignItems: 'flex-end', justifyContent: 'flex-end' }]}
      >
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: come.interpolate({ inputRange: [0, 1], outputRange: [0, 0.7] }) }]}><Pressable accessible={false} onPress={close} style={{ flex: 1, backgroundColor: t.color.canvas }} /></Animated.View>
        <Animated.View
          {...(onTall ? { onLayout: (e: { nativeEvent: { layout: { height: number } } }) => onTall(e.nativeEvent.layout.height) } : {})}
          accessibilityViewIsModal
          accessibilityLabel={label}
          onAccessibilityEscape={close}
          style={[panel, { flexShrink: 1, borderColor: t.color.line, backgroundColor: t.color.surface, boxShadow: t.shadow.overlay }, // A sheet slides and does not fade. In the middle, iOS grows a little and Android drops into place.
            { opacity: still || middle ? come.interpolate({ inputRange: [0, 0.4], outputRange: [0, 1], extrapolate: 'clamp' }) : 1, transform: still ? [] : [middle ? (Platform.OS === 'ios' ? { scale: come.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) } : { translateY: come.interpolate({ inputRange: [0, 1], outputRange: [-t.space.block, 0] }) }) : wide ? { translateX: away } : { translateY: away }, ...(back ? (wide ? [{ translateX: back.interpolate({ inputRange: [0, 1], outputRange: [0, -t.space.section] }) }, { scale: back.interpolate({ inputRange: [0, 1], outputRange: [1, 0.95] }) }] : [{ translateY: back.interpolate({ inputRange: [0, 1], outputRange: [0, -t.space.block] }) }, { scale: back.interpolate({ inputRange: [0, 1], outputRange: [1, 0.94] }) }]) : [])] }] as never}
        >
          {open ? children : last.current}
          {back ? <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: dark.color.canvas, opacity: back.interpolate({ inputRange: [0, 1], outputRange: [0, 0.12] }) }]} /> : null}
        </Animated.View>
      </KeyboardAvoidingView>
    </NativeModal>
  );
}
