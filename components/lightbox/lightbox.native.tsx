import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Image, Modal, Pressable, ScrollView, Text as NativeText, View, useWindowDimensions, type GestureResponderEvent } from 'react-native';
import { Glyph } from '../icon/icon.native';
import type { IconName } from '../icon/icons';
import { animate, useFollow, useSay } from '../shared/motion.native';
import { usePan } from '../shared/pan.native';
import { findPicture, type Place } from '../shared/picture.native';
import { useDark } from '../shared/provider.native';
import { useStrip } from '../shared/strip.native';
import { closest, pull, restFor, saidOf, swipe, type LightboxProps } from './lightbox.props';

type Shot = LightboxProps['pictures'][number];

/** The controls are light on near black, in both modes. */
function Control({ icon, label, disabled = false, onPress }: { icon: IconName; label: string; disabled?: boolean; onPress: () => void }) {
  const t = useDark();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => ({ width: t.target, height: t.target, alignItems: 'center', justifyContent: 'center', borderRadius: t.radius.tag, opacity: disabled ? 0.4 : pressed ? 0.6 : 1 })}><Glyph name={icon} color={t.color.ink} /></Pressable>;
}
/** The small picture stands in until the large one is ready. */
function Frame({ shot, on }: { shot: Shot; on: boolean }) {
  const t = useDark();
  const [state, setState] = useState<'loading' | 'here' | 'failed'>('loading');
  const [turn, setTurn] = useState(0);
  const at = useFollow(state === 'here' || !shot.large ? 1 : 0, 'effect');
  if (state === 'failed') return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: t.space.group, padding: t.space.inset }}><NativeText style={[t.text.small, { color: t.color.ink, textAlign: 'center' }]}>{shot.alt}</NativeText><Pressable accessibilityRole="button" onPress={() => { setTurn(turn + 1); setState('loading'); }} style={{ minHeight: t.target, justifyContent: 'center' }}><NativeText style={[t.text.small, { color: t.color.ink, textDecorationLine: 'underline' }]}>Try again</NativeText></Pressable></View>;
  const fill = { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%' } as const;
  return (
    <>
      {shot.large ? <Image accessible={false} source={{ uri: shot.src }} resizeMode="cover" style={fill} /> : null}
      <Animated.Image key={turn} accessible={on} accessibilityRole="image" accessibilityLabel={shot.alt} source={{ uri: shot.large ?? shot.src }} resizeMode="cover" onLoad={() => setState('here')} onError={() => setState('failed')} style={[fill, { opacity: at }]} />
    </>
  );
}

export function Lightbox({ open, ...rest }: LightboxProps) {
  // It stays for as long as it takes to go back to its place.
  const [last, setLast] = useState(open);
  const [here, setHere] = useState(open !== null);
  if (open !== null && open !== last) setLast(open);
  if (open !== null && !here) setHere(true);
  const at = rest.pictures.findIndex((p) => p.id === last);
  return here && at >= 0 ? <Shown {...rest} at={at} leaving={open === null} onGone={() => setHere(false)} /> : null;
}

function Shown({ pictures, at, onOpen, actions = [], leaving, onGone }: Omit<LightboxProps, 'open'> & { at: number; leaving: boolean; onGone: () => void }) {
  const t = useDark();
  const { width: W, height: H } = useWindowDimensions();
  const count = pictures.length;
  const shot = pictures[at]!;
  const { x, slots, drag, back } = useStrip(at, count, W);
  const v = useRef({ come: new Animated.Value(0), k: new Animated.Value(1), x: new Animated.Value(0), y: new Animated.Value(0), pull: new Animated.Value(0) }).current;
  const [from, setFrom] = useState<Place>();
  const [ready, setReady] = useState(false);
  const away = useRef<ReturnType<typeof findPicture>>(undefined);
  useSay(saidOf(shot.alt, at, count));
  const fitted = (s: Shot) => { const k = Math.min(W / (s.width || 1), H / (s.height || 1)); const width = s.width * k, height = s.height * k; return { left: (W - width) / 2, top: (H - height) / 2, width, height }; };
  const home = fitted(shot);
  /** The page keeps a gap for the picture that is up here. */
  const hide = (what: ReturnType<typeof findPicture>) => { away.current?.hide(false); away.current = what; what?.hide(true); };

  // ---- Opening and closing ----
  useEffect(() => {
    let live = true;
    void (async () => {
      const it = t.reducedMotion ? undefined : findPicture(shot.src);
      const place = await it?.where();
      if (!live) return;
      setFrom(place);
      setReady(true);
      if (place) hide(it);
      animate(v.come, 1, t, place ? 'move' : 'effect', { layout: true }).start();
    })();
    return () => { live = false; away.current?.hide(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- it opens once
  }, []);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } if (away.current) hide(findPicture(shot.src)); /* eslint-disable-next-line react-hooks/exhaustive-deps -- as another comes */ }, [shot.src]);
  useEffect(() => {
    if (!leaving) return;
    let live = true;
    const done = () => { if (!live) return; live = false; hide(undefined); onGone(); };
    void (async () => {
      const place = t.reducedMotion ? undefined : await (away.current ?? findPicture(shot.src))?.where();
      if (!live) return;
      setFrom(place);
      const run = [animate(v.come, 0, t, place ? 'moveFast' : 'leave', { layout: true, timed: true })];
      if (place) for (const [k, to] of [[v.x, 0], [v.y, 0], [v.k, 1]] as const) run.push(animate(k, to, t, 'moveFast', { layout: true, timed: true }));
      Animated.parallel(run).start(done);
    })();
    const late = setTimeout(done, 900);
    return () => { live = false; clearTimeout(late); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- it leaves once
  }, [leaving]);

  // ---- Closer ----
  const view = useRef({ k: 1, x: 0, y: 0 });
  const [near, setNear] = useState(false);
  const draw = (glide = false) => { for (const n of ['k', 'x', 'y'] as const) { v[n].stopAnimation(); if (glide) animate(v[n], view.current[n], t, 'moveFast', { layout: true }).start(); else v[n].setValue(view.current[n]); } };
  const hold = () => { const s = view.current; const lim = (n: number, size: number, all: number) => { const room = Math.max(0, (size * s.k - all) / 2); return Math.max(-room, Math.min(room, n)); }; s.x = lim(s.x, home.width, W); s.y = lim(s.y, home.height, H); draw(true); };
  /** The point under the finger stays where it is. */
  const closer = (to: number, cx = W / 2, cy = H / 2, glide = true) => {
    const s = view.current, by = to / s.k;
    view.current = to <= 1 && glide ? { k: 1, x: 0, y: 0 } : { k: to, x: s.x + (cx - W / 2 - s.x) * (1 - by), y: s.y + (cy - H / 2 - s.y) * (1 - by) };
    setNear(to > 1);
    if (glide) hold(); else draw();
  };
  const full = () => closest(shot.width, home.width);
  useEffect(() => { view.current = { k: 1, x: 0, y: 0 }; setNear(false); v.k.setValue(1); v.x.setValue(0); v.y.setValue(0); }, [at, v]);

  // ---- Left alone ----
  const [idle, setIdle] = useState(false);
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  const reader = useRef(false);
  useEffect(() => { void AccessibilityInfo.isScreenReaderEnabled().then((on) => { reader.current = on; }); }, []);
  const wake = useCallback(() => { setIdle(false); clearTimeout(rest.current); rest.current = setTimeout(() => { if (!reader.current) setIdle(true); }, restFor); }, []);
  useEffect(() => { wake(); return () => clearTimeout(rest.current); }, [wake, at]);
  const seen = useFollow(idle || near ? 0 : 1, 'effect', { layout: true });

  const close = () => { if (!leaving) onOpen(null); };
  const go = (to: number) => { const next = pictures[to]; if (next && to !== at && !leaving) onOpen(next.id); };
  const act = useRef<{ way?: 'side' | 'down'; vx: number; vy: number; k: number; pinch?: number; far: number; dx: number; dy: number }>(undefined);
  const tap = useRef({ time: 0, x: 0, y: 0 });
  const spread = (e: GestureResponderEvent) => { const [a, b] = e.nativeEvent.touches; return a && b ? { far: Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY), x: (a.pageX + b.pageX) / 2, y: (a.pageY + b.pageY) / 2 } : undefined; };
  const pan = usePan({
    starts: !leaving,
    takes: () => !leaving,
    keeps: () => true,
    down: () => { wake(); act.current = { vx: view.current.x, vy: view.current.y, k: view.current.k, far: 0, dx: 0, dy: 0 }; },
    move: (e, g) => {
      const a = act.current;
      if (!a) return;
      const two = spread(e);
      if (two) { if (!a.pinch) { a.pinch = two.far; a.k = view.current.k; } a.far = 99; closer(Math.max(0.7, Math.min(5, (a.k * two.far) / a.pinch)), two.x, two.y, false); return; }
      if (a.pinch) return;
      a.far = Math.max(a.far, Math.hypot(g.dx, g.dy));
      if (a.far < 6) return;
      if (view.current.k > 1) { view.current.x = a.vx + g.dx; view.current.y = a.vy + g.dy; draw(); return; }
      a.way ??= Math.abs(g.dy) > Math.abs(g.dx) || count === 1 ? 'down' : 'side';
      // The dark thins as it is pulled, so people see that letting go will close it.
      if (a.way === 'side') drag(g.dx); else { view.current.y = g.dy; v.y.setValue(g.dy); v.pull.setValue(Math.min(1, Math.abs(g.dy) / 360)); v.k.setValue(1 - Math.min(0.25, Math.abs(g.dy) / 1400)); }
    },
    up: (e, g) => {
      const a = act.current;
      act.current = undefined;
      if (!a) return;
      const now = e.nativeEvent;
      if (a.far < 6) {
        const l = tap.current;
        if (now.timestamp - l.time < 320 && Math.hypot(now.pageX - l.x, now.pageY - l.y) < 24) { tap.current = { time: 0, x: 0, y: 0 }; closer(view.current.k > 1 ? 1 : full(), now.pageX, now.pageY); } else tap.current = { time: now.timestamp, x: now.pageX, y: now.pageY };
        return;
      }
      if (a.pinch) { if (view.current.k > 1) hold(); else closer(1); return; }
      if (view.current.k > 1) { hold(); return; }
      if (a.way === 'side') { const to = at - Math.sign(g.dx); if ((Math.abs(g.dx) > swipe || Math.abs(g.vx) > 0.6) && pictures[to]) go(to); else back(); return; }
      if (Math.abs(g.dy) > pull) { close(); return; }
      view.current.y = 0;
      for (const [k, to] of [[v.y, 0], [v.k, 1], [v.pull, 0]] as const) animate(k, to, t, 'touch', { layout: true }).start();
    },
    cancel: () => { act.current = undefined; view.current = { k: 1, x: 0, y: 0 }; draw(true); animate(v.pull, 0, t, 'moveFast', { layout: true }).start(); back(); },
  });
  const phone = Math.min(W, H) < t.breakpoints.medium;
  const box = (k: 'left' | 'top' | 'width' | 'height') => (from ? v.come.interpolate({ inputRange: [0, 1], outputRange: [{ left: from.x, top: from.y, width: from.width, height: from.height }[k], home[k]] }) : home[k]);
  const controls = { opacity: Animated.multiply(seen, v.come) };
  const top = 4 * t.space.group;
  return (
    <Modal transparent visible animationType="none" statusBarTranslucent supportedOrientations={['portrait', 'landscape']} onRequestClose={close}>
      <View accessibilityViewIsModal accessibilityLabel={shot.alt} onAccessibilityEscape={close} style={{ flex: 1, opacity: ready ? 1 : 0 }}>
        <Animated.View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: t.color.canvas, opacity: Animated.multiply(v.come, v.pull.interpolate({ inputRange: [0, 1], outputRange: [1, 0.25] })) }} />
        <View {...pan} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden' }}>
          <Animated.View pointerEvents="box-none" style={{ flex: 1, transform: [{ translateX: x }] }}>
            {slots.map(({ n, slot }) => {
              const s = pictures[n]!, on = slot === 0;
              return (
                <Animated.View key={s.id} pointerEvents="box-none" {...(on ? {} : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const })} style={{ position: 'absolute', left: slot * W, top: 0, width: W, height: H, opacity: on ? (from ? 1 : v.come) : 1, transform: on ? [{ translateX: v.x }, { translateY: v.y }, { scale: v.k }] : [] }}>
                  <Animated.View style={[{ position: 'absolute', overflow: 'hidden' }, on ? { left: box('left'), top: box('top'), width: box('width'), height: box('height'), borderRadius: from ? v.come.interpolate({ inputRange: [0, 1], outputRange: [from.radius, 0] }) : 0 } : fitted(s)]}><Frame shot={s} on={on} /></Animated.View>
                </Animated.View>
              );
            })}
          </Animated.View>
        </View>
        <Animated.View pointerEvents={idle || near ? 'none' : 'box-none'} style={[{ position: 'absolute', top, right: t.space.group, left: t.space.inset, flexDirection: 'row', alignItems: 'center' }, controls]}>
          <NativeText accessible={false} style={[t.text.caption, { flex: 1, color: t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{count > 1 ? `${at + 1} of ${count}` : ''}</NativeText>
          {actions.map((a) => <Control key={a.label} icon={a.icon} label={a.label} onPress={() => a.onPress(shot.id)} />)}
          <Control icon="close" label="Close" onPress={close} />
        </Animated.View>
        {count > 1 && !phone ? <Animated.View pointerEvents="box-none" style={[{ position: 'absolute', top: (H - t.target) / 2, right: t.space.group, left: t.space.group, flexDirection: 'row', justifyContent: 'space-between' }, controls]}><Control icon="previous" label="Previous" disabled={at === 0} onPress={() => go(at - 1)} /><Control icon="forward" label="Next" disabled={at === count - 1} onPress={() => go(at + 1)} /></Animated.View> : null}
        <Animated.View pointerEvents={idle || near ? 'none' : 'box-none'} style={[{ position: 'absolute', right: 0, bottom: top, left: 0, alignItems: 'center', gap: t.space.group, paddingHorizontal: t.space.inset }, controls]}>
          {shot.caption ? <NativeText style={[t.text.small, { color: t.color.ink, textAlign: 'center' }]}>{shot.caption}</NativeText> : null}
          {count > 1 && !phone ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: t.space.group }}>{pictures.map((p, i) => <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={p.alt} accessibilityState={{ selected: i === at }} onPress={() => go(i)} style={{ width: t.target, height: t.target, borderRadius: t.radius.tag, overflow: 'hidden', borderWidth: t.border.focus, borderColor: i === at ? t.color.ink : 'transparent' }}><Image accessible={false} source={{ uri: p.src }} style={{ width: '100%', height: '100%' }} /></Pressable>)}</ScrollView> : null}
        </Animated.View>
      </View>
    </Modal>
  );
}
