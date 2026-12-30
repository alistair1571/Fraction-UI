import { useState } from 'react';
import { Animated, Pressable, Text as NativeText, View } from 'react-native';
import { Avatar } from '../avatar/avatar.native';
import { Button } from '../button/button.native';
import { Glyph } from '../icon/icon.native';
import { useNow } from '../notification-list/notification-list.props';
import { Fold } from '../shared/fold.native';
import { Enter, useFollow, useSay } from '../shared/motion.native';
import { Layout, useGo, useTokens } from '../shared/provider.native';
import { hitSlop } from '../shared/theme.native';
import { Skeleton } from '../skeleton/skeleton.native';
import { Missed } from '../shared/missed.native';
import { byDay, dayName, latestOf, newOnes, timeOf, type Event, type TimelineProps } from './timeline.props';

function One({ item, fresh, last }: { item: Event; fresh: boolean; last: boolean }) {
  const t = useTokens();
  const go = useGo();
  const [open, setOpen] = useState(false);
  const join = useFollow(1, 'moveFast', { from: fresh ? 0 : 1, delay: t.motion.step * 4, layout: true });
  const turn = useFollow(open ? 1 : 0, 'moveFast');
  const wide = t.width >= t.breakpoints.medium && t.fontScale <= 1.5;
  const at = new Date(item.at);
  const side = t.size.iconLg;
  const small = [t.text.caption, { color: t.color.inkMuted, fontVariant: ['tabular-nums' as const] }];
  const time = <NativeText style={small}>{timeOf(at)}</NativeText>;
  const said = [item.title, item.change ? `from ${item.change.from} to ${item.change.to}` : '', item.detail, `${dayName(at)}, ${timeOf(at)}`].filter(Boolean).join('. ');
  return (
    <Enter still={!fresh}>
      <View style={{ flexDirection: 'row', gap: t.space.group, paddingBottom: last ? 0 : t.space.block }}>
        {last ? null : <Animated.View style={{ position: 'absolute', left: (side - t.border.divider) / 2, top: side + t.space.pair * 2, bottom: t.space.pair, width: t.border.divider, backgroundColor: t.color.line, opacity: join }} />}
        <View style={{ width: side, height: side, alignItems: 'center', justifyContent: 'center' }}>
          {item.by ? <Avatar name={item.by.name} size="sm" {...(item.by.src ? { src: item.by.src } : {})} />
            : item.icon ? <View style={{ width: side, height: side, borderRadius: side, borderWidth: t.border.divider, borderColor: t.color.line, backgroundColor: t.color.surface, alignItems: 'center', justifyContent: 'center' }}><Glyph name={item.icon} size="sm" color={item.tone ? t.color[item.tone] : t.color.inkMuted} /></View>
            : <View style={{ width: t.size.iconSm * 0.65, height: t.size.iconSm * 0.65, borderRadius: side, borderWidth: t.border.divider * 1.5, borderColor: t.color.inkMuted }} />}
        </View>
        <View style={{ flex: 1, gap: t.space.pair }}>
          <Pressable accessible accessibilityRole={item.href !== undefined ? 'link' : 'text'} accessibilityLabel={said} disabled={item.href === undefined} hitSlop={{ top: hitSlop(t, side), bottom: hitSlop(t, side) }} onPress={() => go(item.href!)} style={({ pressed }) => ({ flexDirection: 'row', gap: t.space.group, minHeight: side, alignItems: 'flex-start', opacity: pressed ? 0.6 : 1 })}>
            <View style={{ flex: 1, gap: t.space.pair }}>
              <NativeText style={[t.text.small, { color: t.color.ink, textDecorationLine: item.href !== undefined ? 'underline' : 'none' }]}>{item.title}</NativeText>
              {item.change ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: t.space.related }}><NativeText style={[small, { textDecorationLine: 'line-through' }]}>{item.change.from}</NativeText><NativeText style={[small, { color: t.color.ink }]}>{item.change.to}</NativeText></View> : null}
              {item.detail ? <NativeText style={small}>{item.detail}</NativeText> : null}
              {wide ? null : time}
            </View>
            {wide ? time : null}
          </Pressable>
          {item.also?.length ? (
            <>
              <Pressable accessibilityRole="button" accessibilityLabel={`${open ? 'Show fewer' : `Show all ${item.also.length}`}, ${item.title}`} accessibilityState={{ expanded: open }} hitSlop={t.space.group} onPress={() => setOpen(!open)} style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: t.space.pair, paddingVertical: t.space.pair }}>
                <NativeText style={small}>{open ? 'Show fewer' : `Show all ${item.also.length}`}</NativeText>
                <Animated.View style={{ transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}><Glyph name="expand" size="sm" color={t.color.inkMuted} /></Animated.View>
              </Pressable>
              <Fold open={open}><View style={{ gap: t.space.pair }}>{item.also.map((x, i) => <NativeText key={i} style={small}>{x}</NativeText>)}</View></Fold>
            </>
          ) : null}
        </View>
      </View>
    </Enter>
  );
}

export function Timeline({ label, items, order = 'newest', onMore, loading }: TimelineProps) {
  const t = useTokens();
  const now = useNow();
  const [busy, setBusy] = useState(false);
  const [missed, setMissed] = useState(false);
  const [first] = useState(() => ({ ids: new Set<string>(), latest: 0, ready: false }));
  if (!first.ready && !loading && items.length) { first.ready = true; first.latest = latestOf(items); items.forEach((x) => first.ids.add(x.id)); }
  const fresh = first.ready ? newOnes(items, first.ids, first.latest) : [];
  useSay([...fresh].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())[0]?.title ?? '');
  const more = () => { if (busy || !onMore) return; setBusy(true); setMissed(false); void onMore().catch(() => setMissed(true)).finally(() => setBusy(false)); };
  if (loading) return <Skeleton label={`Loading ${label}`} picture count={3} />;
  const days = byDay(items, order, now);
  return (
    <View accessibilityRole="list" accessibilityLabel={label} style={{ gap: t.space.block }}>
      {days.map((d) => (
        <View key={d.key}>
          <NativeText accessibilityRole="header" style={[t.text.strong, { color: t.color.ink, paddingBottom: t.space.group }]}>{d.day}</NativeText>
          {d.items.map((x, i) => <One key={x.id} item={x} fresh={fresh.includes(x)} last={i === d.items.length - 1} />)}
        </View>
      ))}
      {days.length ? null : <NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>Nothing has happened yet</NativeText>}
      {onMore && days.length ? <Layout.Provider value={{ row: false, stretch: true }}><View style={{ paddingLeft: t.size.iconLg + t.space.group }}>{missed && <Missed>{`${order === 'newest' ? 'Older' : 'More'} ones could not be shown. Check your connection and try again.`}</Missed>}<Button label={order === 'newest' ? 'Show older' : 'Show more'} size="sm" variant="secondary" loading={busy} onPress={more} /></View></Layout.Provider> : null}
    </View>
  );
}
