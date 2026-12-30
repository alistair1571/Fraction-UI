import { Children, isValidElement, useLayoutEffect, useRef, type ReactNode } from 'react';
import { View } from 'react-native';
import { Layout, useTokens } from '../shared/provider.native';
import { ease, Enter } from '../shared/motion.native';
import type { StackProps } from './stack.props';

const flex = { start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch', baseline: 'baseline', between: 'space-between' } as const;

/** What is added comes up into place, one after another. What was there from the start does not. */
function useRising(children: ReactNode, on: boolean): ReactNode {
  const t = useTokens();
  const list = on ? Children.toArray(children) : [];
  const keyOf = (x: ReactNode, i: number) => (isValidElement(x) && x.key !== null ? x.key : String(i));
  const known = useRef<Map<string, number>>(undefined);
  const first = !known.current;
  const was = known.current ?? new Map<string, number>();
  let came = 0;
  const now = new Map(list.map((x, i) => { const k = keyOf(x, i); return [k, was.get(k) ?? (first ? -1 : Math.min(6, came++))] as const; }));
  // The others close up, or make room.
  if (on && !first && (came || [...was.keys()].some((k) => !now.has(k)))) ease(t);
  useLayoutEffect(() => { known.current = now; });
  if (!on) return children;
  return list.map((x, i) => { const k = keyOf(x, i), at = now.get(k)!; return <Enter key={k} still={at < 0} index={Math.max(0, at)}>{x}</Enter>; });
}

export function Stack({ children: given, gap, direction, rowFrom, align, justify, wrap, inset, grow, rise = false }: StackProps) {
  const t = useTokens();
  const children = useRising(given, rise);
  const split = rowFrom !== undefined && t.width >= t.breakpoints[rowFrom];
  const row = direction === 'row' || split;
  // With rowFrom, align is for the row only: while the children are in a column they fill the width.
  const across = rowFrom && !split ? 'stretch' : align ?? (direction === 'row' ? 'center' : 'stretch');
  return (
    <Layout.Provider value={{ row, stretch: across === 'stretch' }}>
      <View
        style={{
          flexDirection: row ? 'row' : 'column',
          gap: t.space[gap],
          alignItems: flex[across],
          ...(justify ? { justifyContent: flex[justify] } : {}),
          ...(wrap ? { flexWrap: 'wrap' } : {}),
          ...(inset === 'card' ? { padding: t.space.inset } : inset === 'screen' ? { paddingHorizontal: t.space.block } : {}),
          ...(grow ? { flex: 1 } : {}),
        }}
      >
        {split
          ? Children.toArray(children).map((child, i) => <Layout.Provider key={i} value={{ row: false, stretch: true }}><View style={{ flex: 1 }}>{child}</View></Layout.Provider>)
          : children}
      </View>
    </Layout.Provider>
  );
}
