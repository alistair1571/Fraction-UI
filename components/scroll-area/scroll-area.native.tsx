import { useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, ScrollView, View, useWindowDimensions } from 'react-native';
import { useTokens } from '../shared/provider.native';
import { Scroller } from '../shared/scroller.native';
import type { ScrollAreaProps } from './scroll-area.props';

export function ScrollArea({ label, children, direction = 'vertical', height = 'half' }: ScrollAreaProps) {
  const t = useTokens();
  const screen = useWindowDimensions().height;
  const down = direction === 'vertical';
  const [hidden, setHidden] = useState({ before: false, after: false });
  const size = useRef({ at: 0, room: 0, all: 0 }).current;
  const look = () => {
    const next = { before: size.at > 0, after: size.at + size.room < size.all - 1 };
    setHidden((was) => (was.before === next.before && was.after === next.after ? was : next));
  };
  const line = (on: boolean) => ({ ...(down ? { height: t.border.divider } : { width: t.border.divider }), backgroundColor: on ? t.color.line : 'transparent' });
  const fill = down && height === 'fill';
  const at = useRef(new Animated.Value(0)).current;
  const [top, setTop] = useState<ReactNode>(null);
  const [foot, setFoot] = useState<ReactNode>(null);
  const view = useRef<ComponentRef<typeof ScrollView>>(null);
  const box = useRef<ComponentRef<typeof View>>(null);
  const smooth = useRef(true);
  smooth.current = !t.reducedMotion;
  const scroller = useMemo(() => (fill ? {
    at, setTop, setFoot,
    // A third of the way down, clear of what may lie over the top.
    reach: (el: ComponentRef<typeof View>) => box.current?.measureInWindow((_x, above) => el.measureInWindow((_left, y) => view.current?.scrollTo({ y: Math.max(0, size.at + y - above - size.room / 3), animated: smooth.current }))),
  } : null), [fill, at, size]);
  return (
    <View ref={box} style={[{ flexDirection: down ? 'column' : 'row', flexShrink: 1 }, fill && { flex: 1 }, down && !fill && { maxHeight: screen / (height === 'third' ? 3 : 2) }]}>
      <View style={line(hidden.before)} />
      <ScrollView
        ref={view}
        accessibilityLabel={label}
        horizontal={!down}
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        onScroll={({ nativeEvent: { contentOffset: o } }) => { size.at = down ? o.y : o.x; at.setValue(size.at); look(); }}
        onLayout={({ nativeEvent: { layout: l } }) => { size.room = down ? l.height : l.width; look(); }}
        onContentSizeChange={(w, h) => { size.all = down ? h : w; look(); }}
        style={{ flexGrow: fill || !down ? 1 : 0, flexShrink: 1 }}
      >
        <Scroller.Provider value={scroller}>{children}</Scroller.Provider>
      </ScrollView>
      <View style={line(hidden.after)} />
      {top ? <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>{top}</View> : null}
      {foot}
    </View>
  );
}
