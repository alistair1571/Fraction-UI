import { Children, createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, PanResponder, Platform, ScrollView, Text as NativeText, View } from 'react-native';
import { Button } from '../button/button.native';
import { Glyph } from '../icon/icon.native';
import { IconButton } from '../icon-button/icon-button.native';
import { Modal } from '../shared/modal.native';
import { animate, Enter, useSay, useShake } from '../shared/motion.native';
import { Boxed, Layout, useTokens } from '../shared/provider.native';
import { Text } from '../text/text.native';
import { leaving, type SheetProps } from './sheet.props';

/** The sheet that something is drawn inside, and how far it has been set back. */
const Behind = createContext<{ depth: number; back: Animated.Value | undefined }>({ depth: 0, back: undefined });

/** Two buttons side by side. On a phone each takes half. */
function Pair({ wide, children }: { wide: boolean; children: ReactNode }) {
  const t = useTokens();
  return <Layout.Provider value={{ row: wide, stretch: !wide }}><View style={{ flexDirection: 'row', gap: t.space.related }}>{Children.toArray(children).map((x, i) => <View key={i} style={wide ? undefined : { flex: 1 }}>{x}</View>)}</View></Layout.Provider>;
}

export function Sheet({ open, onClose: shut, title, children, action, loading, error, unsaved = false, top, second }: SheetProps) {
  const t = useTokens();
  const [asking, setAsking] = useState(false);
  const [x, shake] = useShake();
  // It starts again each time it opens, and there is nothing to ask once nothing would be lost.
  if (asking && (!open || !unsaved)) setAsking(false);
  const onClose = () => { if (!unsaved || !open) { shut(); return; } if (asking) shake(); setAsking(true); };
  useSay(asking ? leaving.ask : '');
  const wide = t.width >= t.breakpoints.medium;
  const [more, setMore] = useState({ above: false, below: false });
  const size = useRef({ y: 0, view: 0, content: 0 }).current;
  const look = () => {
    const next = { above: size.y > 0, below: size.y + size.view < size.content - 1 };
    setMore((was) => (was.above === next.above && was.below === next.below ? was : next));
  };
  const pull = useRef(new Animated.Value(0)).current;
  const own = useRef(new Animated.Value(0)).current;
  const { depth, back } = useContext(Behind);
  const here = useMemo(() => ({ depth: depth + 1, back: own }), [depth, own]);
  const tall = useRef(1);
  useEffect(() => { if (open && depth > 1) console.error('Two Sheets at most. If you need a third, the first should have been a page.'); }, [open, depth]);
  // Over another sheet, that one goes back as this one comes, and forward as it leaves.
  useEffect(() => {
    if (!back) return;
    const move = animate(back, open ? 1 : 0, t, open ? 'enter' : 'leave', { layout: true });
    move.start();
    return () => move.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only opening and closing move it
  }, [open, back]);
  useEffect(() => () => back?.setValue(0), [back]);
  const now = useRef({ onClose, can: false, holds: false, t, back });
  now.current = { onClose, can: !wide && !loading, holds: unsaved, t, back };
  // Pulled down far enough, it carries on from there. The next time it opens it starts again.
  useEffect(() => { if (open) pull.setValue(0); }, [open, pull]);
  // On a phone the title can be dragged down to close. The close button does the same.
  const drag = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => now.current.can && g.dy > 4 && g.dy > Math.abs(g.dx),
    onPanResponderMove: (_, g) => { const by = Math.max(0, g.dy); pull.setValue(by); now.current.back?.setValue(1 - Math.min(1, by / tall.current)); },
    onPanResponderRelease: (_, g) => { const far = g.dy > 100 || g.vy > 1; if (far) now.current.onClose(); if (!far || now.current.holds) { animate(pull, 0, now.current.t, 'moveFast', { layout: true, velocity: g.vy * 1000 }).start(); if (now.current.back) animate(now.current.back, 1, now.current.t, 'moveFast', { layout: true }).start(); } },
    onPanResponderTerminate: () => { pull.setValue(0); now.current.back?.setValue(1); },
  })).current;
  // Android announces the live region below by itself.
  useEffect(() => { if (open && error && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(error); }, [open, error]);
  // Clears the home indicator, and the status bar above a side panel.
  const clear = 2 * t.space.inset;
  const line = (on: boolean) => (on ? t.color.line : 'transparent');
  return (
    <Modal open={open} side="edge" label={title} {...(loading ? { locked: true } : {})} {...(t.reducedMotion ? {} : { back: own })} onTall={(h) => { tall.current = h; }} onClose={onClose}>
      <Animated.View style={{ flexShrink: 1, flexGrow: wide ? 1 : 0, paddingTop: wide ? clear : 0, transform: [{ translateY: pull }] }}>
        <View {...drag.panHandlers} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.space.group, paddingVertical: t.space.group, paddingLeft: t.space.inset, paddingRight: t.space.group, borderBottomWidth: t.border.divider, borderColor: line(more.above) }}>
          <Text kind="heading" level={2}>{title}</Text>
          <Layout.Provider value={{ row: true, stretch: false }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight }}>{top}<IconButton icon="close" label="Close" disabled={loading} onPress={onClose} /></View></Layout.Provider>
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={32}
          onScroll={(e) => { size.y = e.nativeEvent.contentOffset.y; look(); }}
          onLayout={(e) => { size.view = e.nativeEvent.layout.height; look(); }}
          onContentSizeChange={(_, height) => { size.content = height; look(); }}
          style={{ flexGrow: wide ? 1 : 0, flexShrink: 1 }}
          contentContainerStyle={{ gap: t.space.block, paddingHorizontal: t.space.inset, paddingTop: t.space.pair, paddingBottom: action || second || error ? t.space.block : clear }}
        >
          <Layout.Provider value={{ row: false, stretch: true, edge: 'padded' }}><Behind.Provider value={here}><Boxed.Provider value>{children}</Boxed.Provider></Behind.Provider></Layout.Provider>
        </ScrollView>
        {action || second || error || asking ? (
          <Animated.View style={{ transform: [{ translateX: x }], gap: t.space.group, paddingTop: t.space.group, paddingHorizontal: t.space.inset, paddingBottom: clear, borderTopWidth: t.border.divider, borderColor: line(more.below) }}>
            {asking ? (
              <Enter key="ask">
                <View style={{ gap: t.space.group }}>
                  <NativeText accessibilityLiveRegion="polite" style={[t.text.strong, { color: t.color.ink }]}>{leaving.ask}</NativeText>
                  <Pair wide={wide}><Button label={leaving.stay} variant="secondary" size={wide ? 'md' : 'lg'} fullWidth={!wide} onPress={() => setAsking(false)} /><Button label={leaving.go} variant="danger" size={wide ? 'md' : 'lg'} fullWidth={!wide} onPress={shut} /></Pair>
                </View>
              </Enter>
            ) : null}
            {error && !asking ? (
              <View accessibilityRole="alert" accessibilityLiveRegion="assertive" style={{ flexDirection: 'row', gap: t.space.related }}>
                <Glyph name="error" color={t.color.negative} />
                <NativeText style={[t.text.small, { color: t.color.negative, flexShrink: 1 }]}>{error}</NativeText>
              </View>
            ) : null}
            {asking ? null : second ? (
              <Pair wide={wide}><Button label={second.label} variant="secondary" size={wide ? 'md' : 'lg'} disabled={loading} onPress={second.onPress} fullWidth={!wide} />{action ? <Button label={action.label} size={wide ? 'md' : 'lg'} loading={loading} onPress={action.onPress} fullWidth={!wide} /> : null}</Pair>
            ) : action ? <Button label={action.label} size={wide ? 'md' : 'lg'} loading={loading} onPress={action.onPress} fullWidth={!wide} /> : null}
          </Animated.View>
        ) : null}
      </Animated.View>
    </Modal>
  );
}
