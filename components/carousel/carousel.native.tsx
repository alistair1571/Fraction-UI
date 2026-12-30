import { Children, useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Animated, Text as NativeText, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { IconButton } from '../icon-button/icon-button.native';
import { Link } from '../link/link.native';
import { useTokens } from '../shared/provider.native';
import { Covers } from './covers.native';
import { fits, placeOf, type CarouselProps } from './carousel.props';

export function Carousel({ show, ...rest }: CarouselProps) { return show === 'covers' ? <Covers {...rest} /> : <Row show={show} {...rest} />; }

function Row({ label, children, show = 'several', title, seeAll, level = 2, onShown, loading = false }: Omit<CarouselProps, 'show'> & { show?: 'several' | 'one' | undefined }) {
  const t = useTokens();
  const row = useRef<ComponentRef<typeof Animated.ScrollView>>(null);
  const x = useRef(new Animated.Value(0)).current;
  const [wide, setWide] = useState(t.width - 2 * t.space.inset);
  const [at, setAt] = useState(0);
  const told = useRef(0);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(settle.current), []);
  const things = Children.toArray(children);
  const count = things.length;
  const gap = t.space.group;
  const many = fits(wide, show);
  const one = (wide - gap * Math.floor(many)) / many;
  const step = one + gap;
  const whole = Math.max(1, Math.floor((wide + gap) / step));
  const end = Math.max(0, count - whole);
  const more = !loading && count > many - 0.01;
  const place = placeOf(Math.min(at, end), Math.min(count, Math.min(at, end) + whole) - 1, count);
  const look = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset: { x: now }, contentSize, layoutMeasurement: box } = e.nativeEvent;
    const next = now >= contentSize.width - box.width - 4 ? end : Math.max(0, Math.min(end, Math.round(now / step)));
    setAt(next);
    clearTimeout(settle.current);
    settle.current = setTimeout(() => { if (told.current === next) return; told.current = next; onShown?.(next); AccessibilityInfo.announceForAccessibility(placeOf(next, Math.min(count, next + whole) - 1, count)); }, 150);
  };
  const by = (way: 1 | -1) => row.current?.scrollTo({ x: Math.max(0, Math.min(end, at + way * Math.max(1, whole - 1))) * step, animated: !t.reducedMotion });
  const phone = t.width < t.breakpoints.medium;
  return (
    <View accessibilityLabel={label} accessibilityState={{ busy: loading }} style={{ gap: t.space.group }} onLayout={(e) => { const w = e.nativeEvent.layout.width; if (w) setWide(w); }}>
      {title || seeAll || more ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.group }}>
          <View style={{ flex: 1 }}>{title ? <NativeText accessibilityRole="header" aria-level={level} style={[t.text.heading, { color: t.color.ink }]}>{title}</NativeText> : null}</View>
          {more ? <NativeText accessible={false} style={[t.text.caption, { color: t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{place}</NativeText> : null}
          {seeAll ? <Link href={seeAll.href} standalone>{seeAll.label}</Link> : null}
          {more && !phone ? <View style={{ flexDirection: 'row' }}><IconButton icon="previous" label={`Previous. Now ${place}`} disabled={at <= 0} onPress={() => by(-1)} /><IconButton icon="forward" label={`Next. Now ${place}`} disabled={at >= end} onPress={() => by(1)} /></View> : null}
        </View>
      ) : null}
      <Animated.ScrollView ref={row} horizontal showsHorizontalScrollIndicator={false} snapToInterval={step} decelerationRate="fast" scrollEnabled={more} scrollEventThrottle={16} onScroll={Animated.event([{ nativeEvent: { contentOffset: { x } } }], { useNativeDriver: true, listener: look })} contentContainerStyle={{ gap, alignItems: 'stretch' }} style={{ overflow: 'visible' }}>
        {loading
          ? Array.from({ length: Math.ceil(many) }, (_, i) => <View key={i} style={{ width: one, aspectRatio: 0.8, borderRadius: t.radius.card, backgroundColor: t.color.sunken }} />)
          : things.map((thing, i) => {
            // What comes in grows to its full size at the edge, and what leaves shrinks.
            const scale = t.reducedMotion ? 1 : x.interpolate({ inputRange: [i * step - wide, i * step + one - wide, i * step, i * step + one], outputRange: [0.93, 1, 1, 0.93], extrapolate: 'clamp' });
            return <Animated.View key={i} style={{ width: one, transform: [{ scale }] }}>{thing}</Animated.View>;
          })}
      </Animated.ScrollView>
    </View>
  );
}
