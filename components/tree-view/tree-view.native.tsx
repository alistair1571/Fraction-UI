import { useCallback, useMemo, useState } from 'react';
import { Animated, Pressable, Text as NativeText, View } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { Menu } from '../menu/menu.native';
import { ease, Enter, useFollow, useSay } from '../shared/motion.native';
import { Layout, useTokens } from '../shared/provider.native';
import { Spinner } from '../shared/spinner.native';
import { Tile, type Rect } from '../shared/tile.native';
import { linesOf, useOpen, type Line } from '../shared/branches';
import { above, find, iconOf, placesFor, type Item, type TreeViewProps } from './tree-view.props';

const none: Rect = { x: 0, y: 0, width: 0, height: 0 };

function Turn({ open }: { open: boolean }) {
  const t = useTokens();
  const at = useFollow(open ? 1 : 0, 'moveFast');
  return <Animated.View style={{ transform: [{ rotate: at.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] }) }] }}><Glyph name="forward" size="sm" color={t.color.inkMuted} /></Animated.View>;
}

export function TreeView({ label, items, current, onOpen, onFetch, onMove }: TreeViewProps) {
  const t = useTokens();
  const [busy, setBusy] = useState<string[]>([]);
  const [going, setGoing] = useState<string>();
  const [said, setSaid] = useState('');
  const [parts, setParts] = useState<Record<string, Rect>>({});
  const [touched, setTouched] = useState(false);
  useSay(said);
  const holds = useMemo(() => above(items, current) ?? [], [items, current]);
  const { isOpen, set } = useOpen(useCallback((x: string) => holds.includes(x), [holds]));
  const lines = linesOf(items, (x) => x.id, (x) => x.items, isOpen);
  const step = t.space.group;

  const [missed, setMissed] = useState<string[]>([]);
  const press = (x: Line<Item>) => {
    setTouched(true);
    if (x.open === undefined) { onOpen(x.id); return; }
    ease(t);
    set(x.id, !x.open);
    if (x.open || x.item.items !== null || !onFetch || busy.includes(x.id)) return;
    setBusy((was) => [...was, x.id]);
    setMissed((was) => was.filter((y) => y !== x.id));
    // It stays open and says so. Closing it and opening it again asks once more.
    void onFetch(x.id).then(() => ease(t), () => { ease(t); setMissed((was) => [...was, x.id]); }).finally(() => setBusy((was) => was.filter((y) => y !== x.id)));
  };
  const move = (item: Item, into: string | null) => {
    const where = into === null ? 'the top level' : find(items, into)?.label ?? '';
    setGoing(item.id);
    const back = () => setSaid(`${item.label} could not be moved`);
    void onMove!(item.id, into).then((ok) => { ease(t); if (ok === false) back(); else setSaid(`${item.label} is now in ${where}`); }, back).finally(() => setGoing(undefined));
  };
  const at = current !== undefined && lines.some((x) => x.id === current) ? parts[current] : undefined;
  return (
    <View accessibilityRole="list" accessibilityLabel={label}>
      <Tile at={at} style={{ borderRadius: t.radius.button, backgroundColor: t.color.sunken }} />
      {lines.map((x) => {
        const mine = x.id === current;
        const color = mine ? t.color.ink : t.color.inkMuted;
        const places = onMove ? placesFor(items, x.id) : [];
        const guides = Array.from({ length: x.level }, (_, i) => <View key={i} pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: i * step + t.space.related + t.size.iconMd / 2, width: t.border.divider, backgroundColor: t.color.line }} />);
        return (
          <View key={x.id} onLayout={(e) => { const { y } = e.nativeEvent.layout; setParts((was) => ({ ...was, [x.id]: { ...none, ...was[x.id], y } })); }}>
            <Enter still={!touched} style={{ flexDirection: 'row', alignItems: 'center' }}>
              {guides}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={[x.item.label, x.item.count === undefined ? '' : String(x.item.count), `level ${x.level + 1}`].filter(Boolean).join(', ')}
                accessibilityState={{ selected: mine, busy: busy.includes(x.id), ...(x.open === undefined ? {} : { expanded: x.open }) }}
                onLayout={(e) => { const { layout } = e.nativeEvent; setParts((was) => ({ ...was, [x.id]: { ...none, ...was[x.id], x: layout.x, width: layout.width, height: layout.height } })); }}
                onPress={() => press(x)}
                style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', gap: t.space.tight, minHeight: t.size.row, marginLeft: x.level * step, paddingHorizontal: t.space.related, borderRadius: t.radius.button, opacity: going === x.id ? 0.4 : 1, backgroundColor: pressed && !mine ? t.color.sunken : 'transparent' })}
              >
                <View style={{ width: t.size.iconMd, alignItems: 'center' }}>{busy.includes(x.id) ? <Spinner color={t.color.inkMuted} /> : x.open === undefined ? null : <Turn open={x.open} />}</View>
                <Glyph name={iconOf(x.item, !!x.open)} color={color} />
                <NativeText numberOfLines={1} style={[t.text.button, { flex: 1, color }]}>{x.item.label}</NativeText>
                {x.item.count === undefined ? null : <NativeText style={[t.text.caption, { color: t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{x.item.count}</NativeText>}
              </Pressable>
              {places.length ? <Layout.Provider value={{ row: true, stretch: false }}><Menu label="Move to" about={x.item.label} size="sm" items={places.map((p) => ({ label: p.label, onPress: () => move(x.item, p.id) }))} /></Layout.Provider> : null}
            </Enter>
            {x.open && (x.item.items ? !x.item.items.length : missed.includes(x.id)) ? <NativeText accessibilityLiveRegion="polite" style={[t.text.small, { color: t.color.inkMuted, paddingVertical: t.space.tight, paddingLeft: (x.level + 1) * step + t.space.related + t.size.iconMd + t.space.tight }]}>{x.item.items ? 'Nothing in here' : 'Could not be opened. Close it and open it again to try once more.'}</NativeText> : null}
          </View>
        );
      })}
    </View>
  );
}
