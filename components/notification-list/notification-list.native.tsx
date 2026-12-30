import { useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Animated, Pressable, RefreshControl, SectionList, Text as NativeText, View } from 'react-native';
import { Avatar } from '../avatar/avatar.native';
import { Button } from '../button/button.native';
import { Glyph } from '../icon/icon.native';
import { IconButton } from '../icon-button/icon-button.native';
import { ease, Enter, useFollow, useMoved, useSay } from '../shared/motion.native';
import { Layout, useGo, useTokens } from '../shared/provider.native';
import { Skeleton } from '../skeleton/skeleton.native';
import { Text } from '../text/text.native';
import { Missed } from '../shared/missed.native';
import { Bell } from './bell.native';
import { ago, answered, parted, useNow, type NotificationListProps } from './notification-list.props';

type News = NotificationListProps['items'][number];
const inRow = { row: true, stretch: false };

function Row({ item, now, turn, moved, onRead, leave }: { item: News; now: Date; turn: number; moved: boolean; onRead: () => void; leave: (then: () => void) => void }) {
  const t = useTokens();
  const go = useGo();
  const [answer, setAnswer] = useState<string>();
  const pip = 7;
  const at = useFollow(item.read ? 0 : 1, 'moveFast', { delay: item.read ? Math.min(turn, 12) * t.motion.step : 0 });
  const asks = !!item.actions?.length || !!answer;
  const pressable = !asks && (item.href !== undefined || !!item.onPress);
  const time = ago(item.at, now);
  return (
    <Enter still={!moved}>
      <Pressable
        accessible={!asks || undefined}
        disabled={!pressable}
        accessibilityRole={pressable ? (item.href !== undefined ? 'link' : 'button') : 'text'}
        accessibilityLabel={[item.read ? '' : 'New', item.title, item.detail, time].filter(Boolean).join('. ')}
        onPress={() => { onRead(); leave(() => { if (item.href !== undefined) go(item.href); else item.onPress?.(); }); }}
        style={({ pressed }) => ({ flexDirection: 'row', gap: t.space.group, minHeight: t.size.row, paddingVertical: t.space.group, paddingRight: t.space.inset * 2, paddingLeft: t.space.inset, backgroundColor: pressed ? t.color.sunken : 'transparent' })}
      >
        <Animated.View style={{ position: 'absolute', right: t.space.inset, top: t.space.group + t.space.tight, width: pip, height: pip, borderRadius: pip, backgroundColor: t.color.action, transform: [{ scale: at }] }} />
        {item.from ? <Avatar name={item.from.name} size="sm" {...(item.from.src ? { src: item.from.src } : {})} /> : null}
        <View style={{ flex: 1, gap: t.space.pair }}>
          <NativeText style={[item.read ? t.text.small : t.text.strong, { color: t.color.ink }]}>{item.title}</NativeText>
          {item.detail ? <NativeText style={[t.text.small, { color: t.color.inkMuted }]}>{item.detail}</NativeText> : null}
          <NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>{time}</NativeText>
          {asks ? (
            <Layout.Provider value={inRow}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space.related, paddingTop: t.space.tight }}>
                {answer ? <Enter><View accessible accessibilityLiveRegion="polite" accessibilityLabel={answer} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight, minHeight: t.size.controlSm }}><Glyph name="check" color={t.color.inkMuted} /><NativeText style={[t.text.strong, { color: t.color.inkMuted }]}>{answer}</NativeText></View></Enter>
                  : item.actions!.slice(0, 2).map((a, i) => <Button key={a.label} label={a.label} about={item.title} size="sm" variant={i ? 'quiet' : 'secondary'} onPress={async () => { const done = await a.onPress(); if (done === true) { setAnswer(answered(a.label)); onRead(); return; } return done; }} />)}
              </View>
            </Layout.Provider>
          ) : null}
        </View>
      </Pressable>
    </Enter>
  );
}

export function NotificationList({ unread, ...props }: NotificationListProps) {
  if (props.look !== 'bell') return <List {...props} />;
  return <Bell count={unread ?? props.items.filter((x) => !x.read).length}>{(close) => <List {...props} look="panel" onClose={close} />}</Bell>;
}

/** onClose is there when it stands in the bell. What it is given runs once the list has gone. */
function List({ items, onRead, waiting = 0, onShow, onMore, settingsHref, loading, error, look = 'panel', onClose }: Omit<NotificationListProps, 'unread'> & { onClose?: (then?: () => void) => void }) {
  const t = useTokens();
  const go = useGo();
  const now = useNow();
  const [turns, setTurns] = useState<string[]>([]);
  const [more, setMore] = useState(false);
  const [missed, setMissed] = useState(false);
  const moved = useMoved(items.length);
  useSay(waiting > 0 ? `${waiting} new` : '');
  const fresh = items.filter((x) => !x.read).map((x) => x.id);
  const busy = useRef(false);
  const load = () => { if (busy.current || !onMore) return; busy.current = true; setMore(true); setMissed(false); void onMore().catch(() => setMissed(true)).finally(() => { busy.current = false; setMore(false); }); };
  const show = () => { ease(t); onShow?.(); };
  const word = (label: string, onPress: () => void, role: 'button' | 'link' = 'button') => <Pressable accessibilityRole={role} hitSlop={t.space.group} onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}><NativeText style={[t.text.strong, { color: t.color.ink }]}>{label}</NativeText></Pressable>;
  const line = { paddingHorizontal: t.space.inset, paddingTop: t.space.related, paddingBottom: t.space.block };
  const ready = !loading && !error;
  const leave = (then: () => void) => (onClose ? onClose(then) : then());

  const head = (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.space.group, minHeight: t.size.row, paddingHorizontal: t.space.inset }}>
        <Text kind="heading" level={2}>Notifications</Text>
        {fresh.length && ready ? word('Mark all as read', () => { setTurns(fresh); onRead(fresh); }) : null}
        {onClose ? <Layout.Provider value={inRow}><IconButton icon="close" label="Close" onPress={() => onClose()} /></Layout.Provider> : null}
      </View>
      {waiting > 0 && onShow && ready ? <Enter as="pop" style={{ alignItems: 'center', paddingVertical: t.space.tight }}><Layout.Provider value={inRow}><Button label={`${waiting} new`} size="sm" variant="secondary" onPress={show} /></Layout.Provider></Enter> : null}
      {loading ? <View style={{ paddingHorizontal: t.space.inset, paddingBottom: t.space.inset }}><Skeleton label="Loading notifications" picture count={4} /></View>
        : error ? <View accessibilityRole="alert" style={[line, { flexDirection: 'row', gap: t.space.related }]}><Glyph name="error" color={t.color.negative} /><NativeText style={[t.text.small, { flex: 1, color: t.color.ink }]}>{error}</NativeText>{onShow ? word('Try again', onShow) : null}</View>
        : !items.length ? <NativeText style={[t.text.body, line, { color: t.color.inkMuted }]}>You have seen everything</NativeText> : null}
    </View>
  );
  const foot = (
    <View>
      {onMore && ready && items.length ? <View style={{ alignItems: 'center', padding: t.space.related }}>{missed && <Missed middle>Older ones could not be shown. Check your connection and try again.</Missed>}{more && look === 'page' ? <ActivityIndicator color={t.color.inkMuted} /> : <Layout.Provider value={inRow}><Button label="Show older" size="sm" variant="quiet" loading={more} onPress={load} /></Layout.Provider>}</View> : null}
      {settingsHref !== undefined ? <View style={{ padding: t.space.inset, borderTopWidth: t.border.divider, borderColor: t.color.line, alignItems: 'flex-start' }}>{word('Choose what you hear about', () => leave(() => go(settingsHref)), 'link')}</View> : null}
    </View>
  );
  const parts = ready ? parted(items, now) : [];
  const day = (name: string): ReactNode => (name === 'Today' ? null : <NativeText accessibilityRole="header" style={[t.text.caption, { color: t.color.inkMuted, paddingHorizontal: t.space.inset, paddingTop: t.space.group, paddingBottom: t.space.tight }]}>{name}</NativeText>);
  const row = (x: News) => <Row key={x.id} item={x} now={now} moved={moved} turn={Math.max(0, turns.indexOf(x.id))} onRead={() => { if (!x.read) onRead([x.id]); }} leave={leave} />;

  if (look === 'panel') return <View>{head}{parts.map((p) => <View key={p.name}>{day(p.name)}{p.items.map(row)}</View>)}{foot}</View>;
  return (
    <SectionList
      style={{ flex: 1 }}
      sections={parts.map((p) => ({ name: p.name, data: p.items }))}
      keyExtractor={(x) => x.id}
      stickySectionHeadersEnabled={false}
      renderSectionHeader={({ section }) => <>{day(section.name)}</>}
      renderItem={({ item }) => row(item)}
      ListHeaderComponent={head}
      ListFooterComponent={foot}
      onEndReachedThreshold={0.4}
      onEndReached={load}
      // Pulling down shows the ones that wait.
      {...(onShow ? { refreshControl: <RefreshControl refreshing={false} onRefresh={show} tintColor={t.color.inkMuted} /> } : {})}
    />
  );
}
