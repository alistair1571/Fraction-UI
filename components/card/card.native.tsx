import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Pressable, Text as NativeText, View, type ViewStyle } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { Fold } from '../shared/fold.native';
import { Held, useHold } from '../shared/held.native';
import { Press, ease, useFollow } from '../shared/motion.native';
import { Boxed, Layout, useGo, useTokens } from '../shared/provider.native';
import type { CardProps, TrayProps } from './card.props';
import { Foil } from './foil.native';

const column = { row: false, stretch: true };
const flushed = { ...column, edge: 'flush' } as const;
const inRow = { row: true, stretch: false };
/** The one that is open in a row of cards. Another that opens closes it. */
let over: { close: () => void } | undefined;

export function Card({ children, title, action, tone = 'surface', inset = 'card', href, onPress, more, open: held, onOpen, grows = 'down', shine = false }: CardProps) {
  const t = useTokens();
  const go = useGo();
  const { slot, handlers } = useHold();
  const [own, setOwn] = useState(false);
  const opens = more !== undefined;
  const open = opens && (held ?? own);
  const turn = useFollow(open ? 1 : 0, 'moveFast');
  const me = useRef({ close: () => {} }).current;
  const set = (to: boolean) => {
    if (grows === 'over') { ease(t); if (to) { if (over !== me) over?.close(); over = me; } else if (over === me) over = undefined; }
    setOwn(to);
    onOpen?.(to);
  };
  useEffect(() => { me.close = () => set(false); });
  useEffect(() => () => { if (over === me) over = undefined; }, [me]);
  const flush = inset === 'none';
  const pressable = href !== undefined || onPress !== undefined;
  const level: ViewStyle = { minHeight: t.target, justifyContent: 'center', marginVertical: Math.min(0, ((t.text.heading.lineHeight ?? t.target) - t.target) / 2) };
  const box: ViewStyle = {
    borderRadius: t.radius.card,
    borderWidth: t.border.card,
    ...(tone === 'surface' ? { backgroundColor: t.color.surface, borderColor: t.color.line, ...(t.shadow.card === 'none' ? {} : { boxShadow: t.shadow.card }) } : { backgroundColor: t.color.canvas, borderColor: t.color.lineSoft, borderRadius: t.radius.tag }),
  };
  const content = (
    // Clipping sits on an inner view, because clipping the outer one would cut off its shadow.
    <View style={flush ? { overflow: 'hidden', borderRadius: t.radius.card - t.border.card } : { padding: t.space.inset, gap: t.space.group }}>
      {opens ? (
        <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ expanded: open }} onPress={() => set(!open)} style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.space.group }, level, flush && { paddingHorizontal: t.space.inset, marginVertical: 0 }]}>
          <NativeText style={[t.text.heading, { flexShrink: 1, color: t.color.ink }]}>{title}</NativeText>
          <Animated.View style={{ transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}><Glyph name="expand" color={t.color.inkMuted} /></Animated.View>
        </Pressable>
      ) : (title || action) ? (
        <View style={[{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: t.space.group, rowGap: t.space.related }, flush && { paddingHorizontal: t.space.inset, paddingTop: t.space.inset, paddingBottom: t.space.related }]}>
          {/* With an action, both sides are one touch target tall, so VoiceOver reads the title first. Neither pushes the content down. */}
          {title ? <View accessible={!pressable} accessibilityRole="header" style={[{ flexShrink: 1, justifyContent: 'center' }, action ? level : null]}><NativeText style={[t.text.heading, { color: t.color.ink }]}>{title}</NativeText></View> : null}
          {action ? <Layout.Provider value={inRow}><View style={title ? level : undefined}>{action}</View></Layout.Provider> : null}
        </View>
      ) : null}
      <Boxed.Provider value><Layout.Provider value={flush ? flushed : column}><View style={flush ? undefined : { gap: t.space.group }}>{children}</View></Layout.Provider></Boxed.Provider>
      {opens ? <View style={flush ? undefined : { marginTop: -t.space.group }}><Fold open={open}><Boxed.Provider value><Layout.Provider value={column}><View style={{ gap: t.space.group, marginTop: flush ? 0 : t.space.group, paddingTop: t.space.group, borderTopWidth: t.border.divider, borderColor: t.color.line, ...(flush ? { paddingHorizontal: t.space.inset, paddingBottom: t.space.inset } : {}) }}>{more}</View></Layout.Provider></Boxed.Provider></Fold></View> : null}
    </View>
  );
  const drawn = (band?: ReactNode) => (!pressable ? <View {...handlers} style={[box, open && grows === 'over' && { width: '100%' }]}>{band}<Held.Provider value={slot}>{content}</Held.Provider></View> : (
    <Press accessibilityRole={href !== undefined ? 'link' : 'button'} onPress={() => (href !== undefined ? go(href) : onPress?.())} style={[box]}>
      {band}{content}
    </Press>
  ));
  return shine ? <Foil>{drawn}</Foil> : drawn();
}

export function Tray({ children, title, detail }: TrayProps) {
  const t = useTokens();
  return (
    <View style={{ padding: t.space.related, paddingBottom: t.space.block, borderRadius: t.radius.tray, backgroundColor: t.color.tray }}>
      {children}
      <NativeText accessibilityRole="header" style={[t.text.heading, { color: t.color.ink, marginTop: t.space.block, marginHorizontal: t.space.group }]}>{title}</NativeText>
      {detail ? <NativeText style={[t.text.small, { color: t.color.inkMuted, marginTop: t.space.tight, marginHorizontal: t.space.group }]}>{detail}</NativeText> : null}
    </View>
  );
}
