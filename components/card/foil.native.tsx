import { useId, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, View, type GestureResponderEvent } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { animate } from '../shared/motion.native';
import { OnTint, useTokens } from '../shared/provider.native';
import { leans } from './card.props';

/** It leans after a finger that is held on it, and the light on it slides the other way. The page can still be scrolled from it. */
export function Foil({ children }: { children: (band: ReactNode) => ReactNode }) {
  const t = useTokens();
  const id = `foil${useId().replace(/\W/g, '')}`;
  const box = useRef<ComponentRef<typeof View>>(null);
  const [{ w, h }, setSize] = useState({ w: 0, h: 0 });
  const place = useRef<{ x: number; y: number }>(undefined);
  const lean = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current, on = useRef(new Animated.Value(0)).current;
  const follow = (e: GestureResponderEvent) => {
    if (!place.current || !w || t.reducedMotion) return;
    const part = (n: number, all: number) => Math.min(1, Math.max(0, n / all)), { across, down } = leans(part(e.nativeEvent.pageX - place.current.x, w), part(e.nativeEvent.pageY - place.current.y, h));
    animate(lean, { x: across, y: down }, t, 'moveFast').start();
  };
  const start = (e: GestureResponderEvent) => { if (t.reducedMotion) return; animate(on, 1, t, 'effect').start(); e.persist?.(); box.current?.measureInWindow((x, y) => { place.current = { x, y }; follow(e); }); };
  const end = () => { place.current = undefined; animate(on, 0, t, 'effect').start(); animate(lean, { x: 0, y: 0 }, t, 'touch').start(); };
  const degrees = (v: Animated.Value) => v.interpolate({ inputRange: [-90, 90], outputRange: ['-90deg', '90deg'] });
  const band = (
    <View pointerEvents="none" aria-hidden style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden', borderRadius: t.radius.card - t.border.card }}>
      {w ? (
        <Animated.View style={{ position: 'absolute', top: 0, left: -0.7 * w, opacity: on.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }), transform: [{ translateX: lean.x.interpolate({ inputRange: [-8, 8], outputRange: [0.7 * w, -0.7 * w] }) }] }}>
          <Svg width={2.4 * w} height={h}>
            <Defs><LinearGradient id={id} x1="0" y1="0" x2="1" y2="0.4">{([[0.22, t.color.data2, 0], [0.38, t.color.data2, 0.34], [0.5, t.color.data1, 0.44], [0.6, t.color.data2, 0.26], [0.76, t.color.data2, 0]] as const).map(([at, color, dark]) => <Stop key={at} offset={at} stopColor={color} stopOpacity={dark} />)}</LinearGradient></Defs>
            <Rect width={2.4 * w} height={h} fill={`url(#${id})`} />
          </Svg>
        </Animated.View>
      ) : null}
    </View>
  );
  return (
    <Animated.View ref={box as never} onLayout={(e) => { const { width, height } = e.nativeEvent.layout; setSize({ w: width, h: height }); }} onTouchStart={start} onTouchMove={follow} onTouchEnd={end} onTouchCancel={end} style={{ transform: [{ perspective: 900 }, { rotateY: degrees(lean.x) }, { rotateX: degrees(lean.y) }] }}>
      <OnTint>{children(band)}</OnTint>
    </Animated.View>
  );
}
