import { useState, type ReactNode } from 'react';
import { Animated, View } from 'react-native';
import { useFollow } from './motion.native';

/** Opens and closes in place. What it holds stays drawn, so it can move both ways. */
export function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  const [high, setHigh] = useState(0);
  const at = useFollow(open ? 1 : 0, open ? 'move' : 'moveFast', { layout: true });
  return (
    <Animated.View aria-hidden={!open} pointerEvents={open ? 'auto' : 'none'} style={{ overflow: 'hidden', opacity: at, height: high ? at.interpolate({ inputRange: [0, 1], outputRange: [0, high] }) : open ? undefined : 0 }}>
      <View onLayout={(e) => setHigh(e.nativeEvent.layout.height)} style={high ? { position: 'absolute', left: 0, right: 0, top: 0 } : undefined}>{children}</View>
    </Animated.View>
  );
}
