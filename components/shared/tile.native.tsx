import { useEffect, useRef } from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';
import { animate } from './motion.native';
import { useTokens } from './provider.native';

export interface Rect { x: number; y: number; width: number; height: number }
/** One mark that travels to the place it is given. It appears there the first time, and glides after that. */
export function Tile({ at, style }: { at: Rect | undefined; style: StyleProp<ViewStyle> }) {
  const t = useTokens();
  const v = useRef({ x: new Animated.Value(0), y: new Animated.Value(0), width: new Animated.Value(0), height: new Animated.Value(0), placed: false }).current;
  useEffect(() => {
    if (!at) { v.placed = false; return; }
    const placed = v.placed;
    v.placed = true;
    const to = (k: keyof Rect) => animate(v[k], at[k], placed ? t : { ...t, reducedMotion: true }, 'moveFast', { layout: true });
    const move = Animated.parallel([to('x'), to('y'), to('width'), to('height')]);
    move.start();
    return () => move.stop();
  }, [at?.x, at?.y, at?.width, at?.height, v, t.reducedMotion, t.motion]);
  return at ? <Animated.View pointerEvents="none" style={[style, { position: 'absolute', left: v.x, top: v.y, width: v.width, height: v.height }]} /> : null;
}
