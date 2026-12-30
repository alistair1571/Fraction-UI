import { useContext, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { FlatList, Pressable, ScrollView, Text as NativeText, View } from 'react-native';
import { FieldContext } from '../form-field/field-context';
import { Input } from '../input/input.native';
import { Press, useSay } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { Shut } from '../shared/shut';
import { across, lately, load, rowsOf, search, toned, toneNames, type EmojiPickerProps, type Group, type Row, type Tone } from './emoji-picker.props';

export function EmojiPicker({ onPick, recent, tone = 0, onTone }: EmojiPickerProps) {
  const t = useTokens();
  const shut = useContext(Shut);
  const list = useRef<ComponentRef<typeof FlatList<Row>>>(null);
  const [all, setAll] = useState<Group[]>();
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState(0);
  const fetch = () => { setFailed(false); load().then(setAll, () => setFailed(true)); };
  useEffect(fetch, []);
  // Those used lately are decided once, or the grid would move under the finger.
  const [first] = useState(recent);
  const asked = query.trim();
  const groups = useMemo<Group[]>(() => {
    if (!all) return [];
    if (asked) return [{ name: 'Found', items: search(all, asked) }];
    const used = lately(all, first);
    return [...(used.length ? [{ name: 'Used lately', items: used }] : []), ...all];
  }, [all, asked, first]);
  const rows = useMemo(() => rowsOf(groups).filter((r) => !asked || 'cells' in r), [groups, asked]);
  const found = asked && all ? groups[0]!.items.length : undefined;
  useSay(found === undefined ? '' : found ? `${found} found` : `No emoji for ${asked}`, 700);
  const high = t.target;
  const head = t.size.controlSm;
  const tops = useMemo(() => { let y = 0; return rows.map((r) => { const top = y; y += 'head' in r ? head : high; return top; }); }, [rows, head, high]);
  const pick = (emoji: string) => { onPick(emoji); shut(); };
  const none = [t.text.small, { color: t.color.inkMuted, textAlign: 'center' as const, padding: t.space.section }];
  return (
    <View style={{ gap: t.space.related, height: high * 7, maxHeight: '100%', flexShrink: 1 }}>
      <FieldContext.Provider value={null}><Input type="search" label="Find an emoji" placeholder="Find an emoji" value={query} onChange={(x) => { setQuery(x); list.current?.scrollToOffset({ offset: 0, animated: false }); }} /></FieldContext.Provider>
      {found === undefined && groups.length > 0 ? (
        <View style={{ flexDirection: 'row' }}>
          {groups.map((g, i) => (
            <Pressable key={g.name} accessibilityRole="button" accessibilityLabel={g.name} accessibilityState={{ selected: i === group }} hitSlop={{ top: t.space.tight, bottom: t.space.tight }} onPress={() => { setGroup(i); list.current?.scrollToOffset({ offset: tops[rows.findIndex((r) => 'head' in r && r.group === i)]!, animated: !t.reducedMotion }); }} style={{ flex: 1, height: t.size.controlSm, alignItems: 'center', justifyContent: 'center', borderRadius: t.radius.button, backgroundColor: i === group ? t.color.sunken : 'transparent' }}>
              <NativeText style={{ fontSize: t.size.iconMd, opacity: i === group ? 1 : 0.5 }}>{g.name === 'Used lately' ? '🕘' : g.items[0]!.emoji}</NativeText>
            </Pressable>
          ))}
        </View>
      ) : null}
      {failed ? <NativeText style={none}>The emoji could not be loaded. <NativeText accessibilityRole="button" onPress={fetch} style={{ ...t.text.strong, color: t.color.ink, textDecorationLine: 'underline' }}>Try again</NativeText></NativeText>
        : !all ? <View accessibilityLabel="Emoji are on their way" style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', overflow: 'hidden' }}>{Array.from({ length: across * 4 }, (_, i) => <View key={i} style={{ width: `${100 / across}%`, height: high, alignItems: 'center', justifyContent: 'center' }}><View style={{ width: t.size.iconLg, height: t.size.iconLg, borderRadius: t.size.iconLg, backgroundColor: t.color.sunken }} /></View>)}</View>
          : found === 0 ? <NativeText style={none}>{`No emoji for “${asked}”`}</NativeText> : (
            <FlatList
              ref={list}
              style={{ flex: 1 }}
              accessibilityLabel="Emoji"
              data={rows}
              keyExtractor={(r) => ('head' in r ? r.head : `${r.group} ${r.from}`)}
              getItemLayout={(_, index) => ({ index, offset: tops[index] ?? 0, length: rows[index] && 'head' in rows[index] ? head : high })}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              initialNumToRender={8}
              scrollEventThrottle={32}
              onScroll={(e) => { const y = e.nativeEvent.contentOffset.y; const r = rows[Math.max(0, tops.findLastIndex((x) => x <= y + head))]; if (r && r.group !== group) setGroup(r.group); }}
              renderItem={({ item: r }) => ('head' in r
                ? <View style={{ height: head, justifyContent: 'center' }}><NativeText accessibilityRole="header" style={[t.text.caption, { color: t.color.inkMuted }]}>{r.head}</NativeText></View>
                : <View style={{ flexDirection: 'row', height: high }}>{r.cells.map((e, i) => <Press key={i} by={1.18} accessibilityRole="button" accessibilityLabel={e.name} onPress={() => pick(toned(e, tone))} style={{ width: `${100 / across}%`, alignItems: 'center', justifyContent: 'center' }}><NativeText allowFontScaling={false} style={{ fontSize: t.size.iconLg + t.space.pair }}>{toned(e, tone)}</NativeText></Press>)}</View>)}
            />
          )}
      {onTone ? (
        <ScrollView horizontal style={{ flexGrow: 0 }} accessibilityRole="radiogroup" accessibilityLabel="Skin tone" keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-between', paddingTop: t.space.tight, borderTopWidth: t.border.divider, borderColor: t.color.line }}>
          {toneNames.map((name, i) => <Pressable key={name} accessibilityRole="radio" accessibilityLabel={name} accessibilityState={{ checked: i === tone }} onPress={() => onTone(i as Tone)} style={{ width: high, height: high, alignItems: 'center', justifyContent: 'center', borderRadius: t.radius.button, borderWidth: t.border.control, borderColor: i === tone ? t.color.ink : 'transparent' }}><NativeText allowFontScaling={false} style={{ fontSize: t.size.iconLg }}>{i ? `✋${String.fromCodePoint(0x1f3fa + i)}` : '✋'}</NativeText></Pressable>)}
        </ScrollView>
      ) : null}
    </View>
  );
}
