import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Keyboard, PanResponder, Platform, Pressable, Text as NativeText, View } from 'react-native';
import { animate, Enter, useFollow, useMoved } from '../shared/motion.native';
import { Above, useTokens } from '../shared/provider.native';
import { pileFor, stay, wordsOf, type Dismiss, type One, type Pile, type ToastProps } from './toast.props';

/** Returns a function: toast({ message: 'Link copied' }). One that can be undone stays behind the next. It returns a function that closes it early. */
export function useToast(): (toast: ToastProps) => Dismiss {
  const above = useContext(Above);
  if (!above) throw new Error('Put DesignSystem around the app before using its components.');
  const { show, offset } = above;
  return useCallback((toast) => pileFor(show, (list, pile) => show(list.length ? <Toasts list={list} pile={pile} offset={offset} /> : null)).add(toast), [show, offset]);
}

function Toasts({ list, pile, offset }: { list: readonly One[]; pile: Pile; offset: number }) {
  const t = useTokens();
  const [keyboard, setKeyboard] = useState(0);
  const [pressed, setPressed] = useState(false);
  const [tall, setTall] = useState<Record<number, number>>({});
  const up = list.filter((x) => !x.leaving);
  const front = up[0];
  const open = pressed && up.length > 1;
  const words = front ? wordsOf(front) : '';
  useEffect(() => { if (front) AccessibilityInfo.announceForAccessibility(front.label ? `${words}. ${front.label} is available` : words); }, [front?.id, front?.beat]);
  useEffect(() => { if (up.length < 2) setPressed(false); }, [up.length]);
  useEffect(() => {
    // Android makes room for the keyboard by itself.
    if (Platform.OS !== 'ios') return;
    const subs = [Keyboard.addListener('keyboardWillShow', (e) => setKeyboard(e.endCoordinates.height)), Keyboard.addListener('keyboardWillHide', () => setKeyboard(0))];
    return () => subs.forEach((s) => s.remove());
  }, []);
  // With no bar below it, the space clears the home indicator.
  const bottom = keyboard ? keyboard + t.space.group : offset ? offset + t.space.group : 2 * t.space.inset;
  const high = (id: number) => tall[id] ?? t.target;
  const lift = (n: number) => (open ? up.slice(0, n).reduce((sum, x) => sum + high(x.id) + t.space.related, 0) : n > 0 ? Math.max(0, high(front!.id) - high(up[n]!.id)) + n * t.space.related : 0);
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
      {open ? <Pressable accessible={false} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} onPress={() => setPressed(false)} /> : null}
      <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom, alignItems: 'center', paddingHorizontal: t.space.inset }}>
        {/* Drawn from the back, so the newest is on top. */}
        {[...list].reverse().map((x) => {
          const n = up.indexOf(x);
          return <Toast key={x.id} one={x} n={Math.max(0, n)} lift={n < 0 ? 0 : lift(n)} open={open} many={up.length > 1} pile={pile} onTall={(h) => setTall((was) => (was[x.id] === h ? was : { ...was, [x.id]: h }))} onOpen={up.length > 1 && !open ? () => setPressed(true) : undefined} />;
        })}
      </View>
    </View>
  );
}

function Toast({ one, n, lift, open, many, pile, onTall, onOpen }: { many: boolean; one: One; n: number; lift: number; open: boolean; pile: Pile; onTall: (h: number) => void; onOpen: (() => void) | undefined }) {
  const t = useTokens();
  const { id, label, beat, leaving } = one;
  const come = useRef(new Animated.Value(0)).current;
  const side = useRef(new Animated.Value(0)).current;
  const pushed = useRef(false);
  const moved = useMoved(beat);
  const y = useFollow(lift, open ? 'move' : 'moveFast', { delay: open ? n * t.motion.step : 0 });
  const scale = useFollow(open ? 1 : 1 - n * 0.05, 'moveFast');
  const seen = useFollow(n && !open ? 0 : 1, 'effectFast');
  useEffect(() => {
    const move = animate(come, leaving ? 0 : 1, t, t.reducedMotion ? 'effect' : leaving ? 'leave' : 'enter');
    move.start(({ finished }) => { if (finished && leaving) pile.gone(id); });
    return () => move.stop();
  }, [come, leaving, pile, id, t.reducedMotion, t.motion]);
  useEffect(() => {
    if (open || leaving) return;
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const time = label ? stay.action : stay.words;
    const wait = (ms: number) => { clearTimeout(timer); timer = setTimeout(() => pile.leave(id), ms); };
    wait(time);
    // Reaching it by swiping takes longer.
    void AccessibilityInfo.isScreenReaderEnabled().then((on) => { if (live && on) wait(3 * time); });
    return () => { live = false; clearTimeout(timer); };
  }, [open, leaving, label, beat, pile, id]);
  // It can be pushed away to the side.
  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderMove: (_, g) => side.setValue(g.dx),
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) > 80 || Math.abs(g.vx) > 0.8) { pushed.current = true; pile.leave(id); animate(side, Math.sign(g.dx) * t.breakpoints.medium, t, 'leave').start(); }
      else animate(side, 0, t, 'moveFast', { velocity: g.vx * 1000 }).start();
    },
    onPanResponderTerminate: () => animate(side, 0, t, 'moveFast').start(),
  }), [side, pile, id, t]);
  const behind = n > 0 && !open;
  const words = wordsOf(one);
  return (
    <Animated.View
      {...pan.panHandlers}
      onLayout={(e) => onTall(e.nativeEvent.layout.height)}
      pointerEvents={leaving ? 'none' : 'auto'}
      {...(behind || leaving ? { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const : {})}
      style={{ position: 'absolute', bottom: 0, maxWidth: 10 * t.size.controlLg, opacity: come, transform: [{ translateX: side }, { translateY: Animated.add(Animated.multiply(y, -1), t.reducedMotion ? 0 : come.interpolate({ inputRange: [0, 1], outputRange: [t.space.block, 0] })) }, { scale }] }}
    >
      <Pressable accessible={false} disabled={!onOpen} onPress={onOpen} onAccessibilityEscape={() => pile.leave(id)} style={{ minWidth: many ? 6 * t.size.controlLg : 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.space.block, minHeight: t.target, paddingVertical: t.space.group, paddingHorizontal: t.space.inset, borderRadius: t.radius.control, backgroundColor: t.color.ink, boxShadow: `0 0 0 1px ${t.color.canvas}, ${t.shadow.overlay}` }}>
        <Animated.View style={{ flexShrink: 1, opacity: seen }}><Enter key={beat} still={!moved}><NativeText style={[t.text.strong, { color: t.color.canvas }]}>{words}</NativeText></Enter></Animated.View>
        {label ? (
          <Animated.View style={{ opacity: seen }}>
            <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={behind} hitSlop={t.space.group} onPress={() => pile.undo(id)} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
              <NativeText style={[t.text.section, { color: t.color.canvas }]}>{label}</NativeText>
            </Pressable>
          </Animated.View>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}
