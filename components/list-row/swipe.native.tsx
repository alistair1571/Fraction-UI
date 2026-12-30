import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, PanResponder, Pressable, Text as NativeText, View, type AccessibilityActionEvent } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { ease, animate } from '../shared/motion.native';
import { useTap, useTokens } from '../shared/provider.native';
import { pull, settle, type RowAction } from './list-row.props';

type Act = (a: RowAction, kept?: () => void) => void;
/** The actions of a row for a screen reader, which needs no swipe, and what runs one of them. */
export function useActions(actions: RowAction[] | undefined): [object, Act] {
  const t = useTokens();
  const act: Act = (a, kept = () => {}) => { ease(t); const done = a.onPress(); if (done instanceof Promise) void done.then(kept, kept); else setTimeout(kept, 50); };
  const props = actions?.length ? { accessibilityActions: actions.map((a) => ({ name: a.label, label: a.label })), onAccessibilityAction: (e: AccessibilityActionEvent) => { const a = actions.find((x) => x.label === e.nativeEvent.actionName); if (a) act(a); } } : {};
  return [props, act];
}
/** Only one row is open at a time. */
let shut: (() => void) | undefined;

export function Swipe({ actions, act, children }: { actions: RowAction[]; act: Act; children: ReactNode }) {
  const t = useTokens();
  const tap = useTap();
  const at = useRef(new Animated.Value(0)).current;
  const wide = useRef(0);
  const pulled = useRef(0);
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const first = actions[0];
  const one = t.target * 1.7;
  const full = one * Math.min(3, actions.length);
  const live = useRef(true);
  const to = (x: number, spring = false, velocity = 0) => {
    pulled.current = x;
    if (t.reducedMotion) { at.setValue(x); return; }
    animate(at, x, t, spring ? 'touch' : 'moveFast', { layout: true, velocity }).start();
  };
  const close = (velocity = 0) => { if (!live.current) return; setOpen(false); setAll(false); to(0, true, velocity); if (shut === mine.current) shut = undefined; };
  const now = useRef({ close, to, full, first, act, tap });
  now.current = { close, to, full, first, act, tap };
  const mine = useRef(() => now.current.close());
  useEffect(() => { live.current = true; return () => { live.current = false; if (shut === mine.current) shut = undefined; }; }, []);
  const pan = useMemo(() => {
    let start = 0;
    let past = false;
    const end = (dx: number, vx: number) => {
      const it = now.current;
      const how = settle(pull(start - dx, it.full, it.first), wide.current, it.full, it.first);
      if (how === 'do') { it.to(wide.current); it.act(it.first!, () => now.current.close()); }
      else if (how === 'open') { setOpen(true); setAll(false); it.to(it.full, false, -vx * 1000); shut = mine.current; }
      else it.close(-vx * 1000);
    };
    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => { if (shut && shut !== mine.current) shut(); start = pulled.current; past = false; at.stopAnimation(); },
      onPanResponderMove: (_, g) => {
        const it = now.current;
        const x = pull(start - g.dx, it.full, it.first);
        at.setValue(x);
        const far = settle(x, wide.current, it.full, it.first) === 'do';
        if (far !== past) { past = far; setAll(far); it.tap(); }
      },
      onPanResponderRelease: (_, g) => end(g.dx, g.vx),
      onPanResponderTerminate: () => (start ? now.current.to(now.current.full) : now.current.close()),
    });
  }, [at]);
  return (
    <View {...pan.panHandlers} onLayout={(e) => { wide.current = e.nativeEvent.layout.width; }} style={{ overflow: 'hidden' }}>
      <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents={open ? 'auto' : 'none'} style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: at, flexDirection: 'row', overflow: 'hidden' }}>
        {actions.slice(0, 3).map((a, i) => {
          const color = a.tone ? t.color.canvas : t.color.ink;
          return (
            <Pressable key={a.label} onPress={() => act(a, () => now.current.close())} style={{ flexGrow: all && i ? 0 : 1, flexBasis: 0, alignItems: 'center', justifyContent: 'center', gap: t.space.pair, overflow: 'hidden', backgroundColor: a.tone ? t.color.negative : all && !i ? t.color.line : t.color.sunken }}>
              <Glyph name={a.icon} color={color} />
              <NativeText numberOfLines={1} style={[t.text.micro, { color }]}>{a.label}</NativeText>
            </Pressable>
          );
        })}
      </Animated.View>
      <Animated.View style={{ backgroundColor: t.color.surface, transform: [{ translateX: Animated.multiply(at, -1) }] }}>
        {children}
        {open ? <Pressable accessible={false} onPress={() => now.current.close()} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} /> : null}
      </Animated.View>
    </View>
  );
}
