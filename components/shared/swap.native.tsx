import type { ReactNode } from 'react';
import { Animated, View } from 'react-native';
import { useFollow } from './motion.native';
import { useTokens } from './provider.native';

function One({ on, before, children }: { on: boolean; before: boolean; children: ReactNode }) {
  const t = useTokens();
  const at = useFollow(on ? 1 : 0, t.reducedMotion ? 'effect' : 'moveFast');
  return <Animated.View style={[{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight, opacity: at, transform: [{ translateY: at.interpolate({ inputRange: [0, 1], outputRange: [before ? -t.space.group : t.space.group, 0] }) }] }, !on && { height: 0 }]}>{children}</Animated.View>;
}

/** Several sets of words in one place, with one showing. The next comes up as the last goes. It is as wide as the widest, so nothing around it moves. */
export function Swap({ show, children }: { show: number; children: ReactNode[] }) {
  return <View style={{ alignItems: 'center', flexShrink: 1 }}>{children.map((words, i) => <One key={i} on={i === show} before={i < show}>{words}</One>)}</View>;
}
