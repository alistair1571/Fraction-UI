import { Children, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text as NativeText, View } from 'react-native';
import { IconButton } from '../icon-button/icon-button.native';
import { Link } from '../link/link.native';
import { animate, Enter, useMoved, useSay } from '../shared/motion.native';
import { sideways, usePan } from '../shared/pan.native';
import { useTokens } from '../shared/provider.native';
import { calledOf, coverAt, coverFirst, placeOf, type CarouselProps } from './carousel.props';

const steps = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
export function Covers({ label, children, title, seeAll, level = 2, onShown, loading = false }: Omit<CarouselProps, 'show'>) {
  const t = useTokens();
  const things = Children.toArray(children), count = things.length, last = Math.max(0, count - 1);
  const [at, setAt] = useState(() => coverFirst(count));
  const [wide, setWide] = useState(t.width - 2 * t.space.inset);
  const [high, setHigh] = useState(0);
  const v = useRef(new Animated.Value(at)).current;
  const size = wide < 500 ? 150 : 210, flat = t.reducedMotion, now = Math.min(at, last);
  const changed = useMoved(now);
  const to = (n: number, velocity?: number) => { const next = Math.min(last, Math.max(0, n)); setAt(next); animate(v, next, t, 'move', velocity === undefined ? {} : { velocity }).start(); };
  const told = useRef(at);
  useEffect(() => { const timer = setTimeout(() => { if (told.current !== now) { told.current = now; onShown?.(now); } }, 150); return () => clearTimeout(timer); }, [now, onShown]);
  const pan = usePan({
    takes: (g) => count > 1 && !loading && sideways(g), keeps: () => true,
    down: () => v.stopAnimation(),
    move: (_, g) => { const next = Math.min(last + 0.35, Math.max(-0.35, now - g.dx / 120)); v.setValue(next); },
    up: (_, g) => to(Math.round(now - g.dx / 120 - g.vx * 1.6), -g.vx * 8),
    cancel: () => to(now),
  });
  const said = placeOf(now, now, count), name = calledOf(things[now]);
  useSay(changed ? [name, said].filter(Boolean).join(', ') : '', 200);
  const spots = steps.map((d) => coverAt(d, flat));
  return (
    <View accessibilityLabel={label} accessibilityState={{ busy: loading }} style={{ gap: t.space.group }} onLayout={(e) => { const w = e.nativeEvent.layout.width; if (w) setWide(w); }}>
      {title || seeAll ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.group }}><View style={{ flex: 1 }}>{title ? <NativeText accessibilityRole="header" aria-level={level} style={[t.text.heading, { color: t.color.ink }]}>{title}</NativeText> : null}</View>{seeAll ? <Link href={seeAll.href} standalone>{seeAll.label}</Link> : null}</View> : null}
      <View {...pan} style={{ height: Math.max(high, size) + 2 * t.space.inset, overflow: 'hidden' }}>
        {(loading ? [0, 1, 2, 3, 4] : things).map((thing, i) => {
          const middle = loading ? i === 2 : i === now, d = Animated.subtract(i - (loading ? 2 - at : 0), v);
          const by = (what: 'x' | 'scale' | 'opacity') => d.interpolate({ inputRange: steps, outputRange: spots.map((s) => s[what] * (what === 'x' ? size : 1)), extrapolate: 'clamp' });
          // An app has no depth of its own, so one that stands further back is drawn smaller.
          const back = d.interpolate({ inputRange: [-1, 0, 1], outputRange: [flat ? 1 : 0.9, 1, flat ? 1 : 0.9], extrapolate: 'clamp' });
          return (
            <Animated.View key={i} onLayout={(e) => { if (!i) setHigh(e.nativeEvent.layout.height); }} style={{ position: 'absolute', top: t.space.group, left: '50%', width: size, marginLeft: -size / 2, zIndex: 99 - Math.abs(i - now), opacity: by('opacity'), transform: [{ perspective: 900 }, { translateX: by('x') }, { rotateY: d.interpolate({ inputRange: [-1, 0, 1], outputRange: [flat ? '0deg' : '56deg', '0deg', flat ? '0deg' : '-56deg'], extrapolate: 'clamp' }) }, { scale: Animated.multiply(by('scale'), back) }] }}>
              <View style={{ overflow: 'hidden', borderRadius: t.radius.tag }}>{loading ? <View style={{ aspectRatio: 1, backgroundColor: t.color.sunken }} /> : thing as never}</View>
              {/* One at the side comes to the middle first. Only the middle one opens. */}
              {!middle && !loading ? <Pressable accessibilityRole="button" accessibilityLabel={`Show ${calledOf(thing as never) ?? placeOf(i, i, count)}`} onPress={() => to(i)} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }} /> : null}
            </Animated.View>
          );
        })}
      </View>
      {name && !loading ? <Enter key={now} still={!changed}><NativeText style={[t.text.strong, { color: t.color.ink, textAlign: 'center' }]}>{name}</NativeText></Enter> : null}
      {!loading && count > 1 ? <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: t.space.related }}><IconButton icon="previous" label={`Previous. Now ${said}`} disabled={now <= 0} onPress={() => to(now - 1)} /><NativeText accessible={false} style={[t.text.caption, { color: t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{said}</NativeText><IconButton icon="forward" label={`Next. Now ${said}`} disabled={now >= last} onPress={() => to(now + 1)} /></View> : null}
    </View>
  );
}
