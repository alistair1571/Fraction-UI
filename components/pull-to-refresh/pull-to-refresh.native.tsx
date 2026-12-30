import { useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, ScrollView, Text as NativeText, View } from 'react-native';
import { IconButton } from '../icon-button/icon-button.native';
import { useNow } from '../notification-list/notification-list.props';
import { animate, ease } from '../shared/motion.native';
import { usePan } from '../shared/pan.native';
import { useTap, useTokens } from '../shared/provider.native';
import { Ring } from '../shared/ring.native';
import { Scroller } from '../shared/scroller.native';
import { enough, give, saidAt, standing, wordsAt, type PullToRefreshProps } from './pull-to-refresh.props';
import { usePull } from './use-pull';

export function PullToRefresh({ onRefresh, children, updated, label = 'Refresh' }: PullToRefreshProps) {
  const t = useTokens();
  const tap = useTap();
  const now = useNow();
  const it = usePull(onRefresh);
  const y = useRef(new Animated.Value(0)).current;
  const pulled = useRef(0);
  const scrolled = useRef(0);
  const scroller = useContext(Scroller);
  // The part of the ring is kept in twelfths, so a finger does not draw it again at every point.
  const [part, setPart] = useState(0);
  const words = wordsAt(it.stage, it.fresh, updated, now);
  const said = saidAt(it.stage, words);
  useEffect(() => { if (said) AccessibilityInfo.announceForAccessibility(said); }, [said]);

  // New rows open and the rest slide down, but only for what a refresh brought.
  const last = useRef(children);
  if (last.current !== children) { last.current = children; if (it.busy) ease(t); }

  useEffect(() => {
    if (!scroller) return;
    const id = scroller.at.addListener(({ value }) => { scrolled.current = value; });
    return () => scroller.at.removeListener(id);
  }, [scroller]);
  const settle = (to: number, how: 'move' | 'touch', velocity?: number) => { pulled.current = to; animate(y, to, t, how, velocity === undefined ? {} : { velocity }).start(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new stage moves it
  useEffect(() => { if (it.stage === 'fetch') settle(standing, 'move'); else if (it.stage === 'rest' && pulled.current) settle(0, 'move'); }, [it.stage]);

  const pan = usePan({
    takes: (g) => !it.busy && scrolled.current <= 0 && g.dy > 6 && g.dy > Math.abs(g.dx),
    keeps: () => true,
    move: (_, g) => {
      const to = give(g.dy);
      const full = to >= enough;
      pulled.current = to;
      y.setValue(to);
      if (full && it.stage !== 'full') tap();
      it.set(full ? 'full' : 'pull');
      setPart(Math.floor(Math.min(1, to / enough) * 12) / 12);
    },
    up: (_, g) => { if (pulled.current >= enough) { void it.run(); return; } settle(0, 'touch', g.vy * 1000); it.set('rest'); },
    cancel: () => { settle(0, 'touch'); it.set('rest'); },
  });

  // Nobody can pull with a screen reader on, so there is a button.
  const [reads, setReads] = useState(false);
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isScreenReaderEnabled().then((on) => { if (live) setReads(on); });
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setReads);
    return () => { live = false; sub?.remove(); };
  }, []);

  const result = it.stage === 'new' || it.stage === 'none' ? 'done' : it.stage === 'failed' ? 'failed' : undefined;
  const inside = (
    <View {...pan} style={{ flexGrow: 1 }}>
      {reads ? <View style={{ alignItems: 'flex-end' }}><IconButton icon="refresh" label={label} disabled={it.busy} onPress={() => { void it.run(); }} /></View> : null}
      <View style={{ overflow: it.stage === 'rest' ? 'visible' : 'hidden', flexGrow: 1 }}>
        {it.stage === 'rest' ? null : (
          <Animated.View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" style={{ position: 'absolute', top: -t.size.controlSm / 2, left: 0, right: 0, height: t.size.controlSm, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: t.space.related, paddingHorizontal: t.space.group, opacity: y.interpolate({ inputRange: [0, standing], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ translateY: Animated.multiply(y, 0.5) }] }}>
            <Ring {...(it.busy ? {} : { part })} result={result} />
            <NativeText numberOfLines={1} style={[t.text.caption, { color: t.color.inkMuted, flexShrink: 1, fontVariant: ['tabular-nums'] }]}>{words}</NativeText>
          </Animated.View>
        )}
        <Animated.View accessibilityState={{ busy: it.stage === 'fetch' }} style={{ transform: [{ translateY: y }] }}>{children}</Animated.View>
      </View>
    </View>
  );
  // Inside a ScrollArea that fills the screen, that is what scrolls.
  if (scroller) return inside;
  return <ScrollView bounces={false} overScrollMode="never" scrollEventThrottle={16} onScroll={(e) => { scrolled.current = e.nativeEvent.contentOffset.y; }} keyboardShouldPersistTaps="handled" style={{ flexGrow: 1, flexShrink: 1 }} contentContainerStyle={{ flexGrow: 1 }}>{inside}</ScrollView>;
}
