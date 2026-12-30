import { cloneElement, isValidElement, useContext, useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, findNodeHandle, Platform, Text as NativeText, View } from 'react-native';
import { Breadcrumb } from '../breadcrumb/breadcrumb.native';
import { Button } from '../button/button.native';
import type { ButtonProps } from '../button/button.props';
import { IconButton } from '../icon-button/icon-button.native';
import { Menu } from '../menu/menu.native';
import { Enter, useMoved } from '../shared/motion.native';
import { Layout, useGo, useTokens } from '../shared/provider.native';
import { Scroller } from '../shared/scroller.native';
import { sorted, type PageHeaderProps } from './page-header.props';

const inRow = { row: true, stretch: false };
const wide = (main: ReactNode) => (isValidElement<ButtonProps>(main) ? cloneElement(main, { size: 'lg', fullWidth: true }) : main);

export function PageHeader({ title, detail, crumbs, status, actions, below, stays }: PageHeaderProps) {
  const t = useTokens();
  const go = useGo();
  const scroller = useContext(Scroller);
  const moved = useMoved(title);
  const h1 = useRef<ComponentRef<typeof NativeText>>(null);
  const [place, setPlace] = useState({ y: 0, height: 0 });
  const narrow = t.width < t.breakpoints.medium;
  const { main, items, others } = sorted(actions, Button, Menu);
  const extra = narrow ? <>{others}{items.length ? <Menu label="More" about={title} items={items} /> : null}</> : actions;
  const any = narrow ? others.length + items.length > 0 : !!actions;
  const last = crumbs?.at(-1);

  // A new screen starts at its title for a screen reader.
  useEffect(() => { if (Platform.OS === 'web') return; const node = findNodeHandle(h1.current); if (node) AccessibilityInfo.setAccessibilityFocus(node); }, []);
  // On a phone the main action is at the bottom, where a thumb is, if a ScrollArea fills the screen.
  const foot = narrow && !!scroller && !!main;
  useEffect(() => {
    if (!foot) return;
    scroller!.setFoot(
      <View style={{ padding: t.space.group, paddingHorizontal: t.space.inset, borderTopWidth: t.border.divider, borderColor: t.color.line, backgroundColor: t.color.canvas }}>
        <Layout.Provider value={{ row: false, stretch: true }}>{wide(main)}</Layout.Provider>
      </View>,
    );
  });
  const slim = !!stays && !!scroller;
  useEffect(() => {
    if (!slim) return;
    const from = place.y + place.height * 0.4;
    const at = scroller!.at.interpolate({ inputRange: [from, from + Math.max(1, place.height * 0.6)], outputRange: [0, 1], extrapolate: 'clamp' });
    scroller!.setTop(
      <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.related, minHeight: t.size.row, paddingHorizontal: t.space.group, borderBottomWidth: t.border.divider, borderColor: t.color.line, backgroundColor: t.color.canvas, opacity: at, transform: [{ translateY: at.interpolate({ inputRange: [0, 0.01], outputRange: [-2 * t.size.row, 0], extrapolate: 'clamp' }) }] }}>
        <Layout.Provider value={inRow}>
          {last ? <IconButton icon="previous" label={`Back to ${last.label}`} onPress={() => go(last.href)} /> : null}
          <NativeText numberOfLines={1} style={[t.text.strong, { flex: 1, color: t.color.ink, paddingHorizontal: t.space.related }]}>{title}</NativeText>
          {any ? extra : null}
        </Layout.Provider>
      </Animated.View>,
    );
  });
  useEffect(() => () => { scroller?.setTop(null); scroller?.setFoot(null); }, [scroller]);

  return (
    <View style={{ gap: t.space.group }}>
      {crumbs?.length ? <Breadcrumb items={crumbs} current={title} /> : null}
      <View onLayout={(e) => { const { y, height } = e.nativeEvent.layout; setPlace((was) => (was.y === y && was.height === height ? was : { y, height })); }} style={{ gap: t.space.pair }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: t.space.group }}>
          <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: t.space.related }}>
            {title
              ? <Enter key={title} still={!moved} style={{ flexShrink: 1 }}><NativeText ref={h1} accessibilityRole="header" style={[t.text.title, { color: t.color.ink }]}>{title}</NativeText></Enter>
              : <View accessible accessibilityLabel="Loading" style={{ width: '60%', height: t.text.title.fontSize, borderRadius: t.radius.tag, backgroundColor: t.color.sunken }} />}
            {status}
          </View>
          <Layout.Provider value={inRow}>{any || (main && !foot) ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.related }}>{any ? extra : null}{narrow && !foot ? main : null}</View> : null}</Layout.Provider>
        </View>
        {detail ? <NativeText style={[t.text.body, { color: t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{detail}</NativeText> : null}
      </View>
      {below ? <View style={{ marginTop: t.space.related }}>{below}</View> : null}
    </View>
  );
}
