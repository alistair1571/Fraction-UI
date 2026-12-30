import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text as NativeText, View } from 'react-native';
import { Button } from '../button/button.native';
import { Checkbox } from '../checkbox/checkbox.native';
import { Glyph } from '../icon/icon.native';
import { Input } from '../input/input.native';
import { RadioGroup } from '../radio-group/radio-group.native';
import { ease, Press, useSay } from '../shared/motion.native';
import { Layout, useTokens } from '../shared/provider.native';
import { Roll } from '../shared/roll.native';
import { Tags } from '../shared/tags.native';
import { MenuList } from '../shared/menu-list.native';
import { Sheet } from '../sheet/sheet.native';
import { inSentences } from './rules';
import { Sentences } from './sentences.native';
import { Views } from './views.native';
import { chosen, cleared, figure, pause, sortOf, toggled, type FilterToolbarProps, type FilterValue } from './filter-toolbar.props';

/** One button for all the filters. They open in a Sheet, and what is on is a line that scrolls. */
export function FilterToolbar(props: FilterToolbarProps) {
  const { label, value, onChange, filters = [], sorts = [], searchFor, results } = props;
  const reads = inSentences(filters);
  const some = !!props.views?.length || !!props.onKeep;
  const [order, setOrder] = useState(false);
  const t = useTokens();
  const [text, setText] = useState(value.search);
  const [open, setOpen] = useState(false);
  const newest = useRef(value);
  const sent = useRef(value.search);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { newest.current = value; if (value.search !== sent.current) { sent.current = value.search; setText(value.search); } }, [value]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const send = (next: FilterValue) => { newest.current = next; onChange(next); };
  const search = (to: string, now = false) => {
    setText(to);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { if (sent.current === to) return; sent.current = to; send({ ...newest.current, search: to }); }, now ? 0 : pause);
  };
  const all = chosen(value, filters);
  // Without results, the last ones stay, muted, until the new number is known.
  const last = useRef(results);
  if (results !== undefined) last.current = results;
  const shown = last.current;
  useSay(results ?? '', 700);
  const sort = sortOf(value, sorts);
  const high = Math.max(t.size.controlLg, t.target);
  return (
    <View accessibilityLabel={label} style={{ gap: t.space.group }}>
      {some ? <Views {...props} change={send} /> : null}
      <Layout.Provider value={{ row: true, stretch: false }}>
        {reads && !searchFor ? null : <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.related }}>
          {searchFor ? <View style={{ flex: 1 }}><Input type="search" label={searchFor} placeholder={searchFor} value={text} onChange={(to) => search(to, to === '')} onSubmit={() => search(text, true)} /></View> : null}
          {!reads && (filters.length || sorts.length > 1) ? (
            <Press accessibilityRole="button" accessibilityLabel={all.length ? `Filters, ${all.length} on` : 'Filters'} onPress={() => setOpen(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight, minHeight: high, paddingHorizontal: t.space.group, borderWidth: t.border.control, borderColor: t.color.controlLine, borderRadius: t.radius.button, backgroundColor: t.color.surface }}>
              <Glyph name="filter" color={t.color.inkMuted} />
              <NativeText style={[t.text.button, { color: t.color.ink }]}>Filters</NativeText>
              {all.length ? <Roll text={String(all.length)} value={all.length} style={[t.text.button, { color: t.color.inkMuted }]} /> : null}
            </Press>
          ) : null}
        </View>}
        {reads ? <Sentences filters={filters} value={value} change={send} latest={() => newest.current} /> : all.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel={`Filters on, ${all.length}`} contentContainerStyle={{ alignItems: 'center', gap: t.space.tight }}>
            <Tags tags={all.map((x) => ({ value: x.key, label: x.label }))} onRemove={(key) => { const x = all.find((y) => y.key === key)!; send(toggled(newest.current, x.filter, x.value)); }} />
            <Pressable accessibilityRole="button" hitSlop={t.space.group} onPress={() => { ease(t); send(cleared(newest.current)); }} style={({ pressed }) => ({ padding: t.space.tight, opacity: pressed ? 0.6 : 1 })}><NativeText style={[t.text.strong, { color: t.color.ink }]}>Clear all</NativeText></Pressable>
          </ScrollView>
        ) : null}
      </Layout.Provider>
      {shown || (reads && sorts.length > 1) ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.space.group }}>
          {shown ? <View accessible accessibilityLabel={shown} style={{ flexShrink: 1, opacity: results === undefined ? 0.5 : 1 }}><Roll text={shown} value={figure(shown)} style={[t.text.small, { color: t.color.inkMuted }]} /></View> : <View />}
          {reads && sorts.length > 1 ? <Pressable accessibilityRole="button" accessibilityLabel={`Order, ${sort!.label}`} hitSlop={t.space.group} onPress={() => setOrder(true)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: t.space.pair, opacity: pressed ? 0.6 : 1 })}><NativeText style={[t.text.strong, { color: t.color.inkMuted }]}>{sort!.label}</NativeText><Glyph name="expand" size="sm" color={t.color.inkMuted} /></Pressable> : null}
        </View>
      ) : null}
      {reads ? <MenuList title="Order" open={order} onClose={() => setOrder(false)} items={sorts.map((s) => ({ label: s.label, chosen: s === sort, onPress: () => send({ ...newest.current, sort: s.value }) }))} /> : null}
      <Sheet open={open} onClose={() => setOpen(false)} title="Filters" action={{ label: shown ? `Show ${shown}` : 'Show', onPress: () => setOpen(false) }}>
        {filters.map((f) => (f.one
          ? <RadioGroup key={f.id} label={f.label} value={value.on[f.id]?.[0] ?? ''} onChange={(v) => send({ ...newest.current, on: { ...newest.current.on, [f.id]: v ? [v] : [] } })} options={[{ value: '', label: 'Any' }, ...(f.options ?? []).map((o) => ({ value: o.value, label: o.label, ...(o.count === undefined ? {} : { aside: String(o.count) }) }))]} />
          : (
            <View key={f.id} style={{ gap: t.space.group }}>
              <NativeText accessibilityRole="header" style={[t.text.strong, { color: t.color.ink }]}>{f.label}</NativeText>
              {(f.options ?? []).map((o) => <Checkbox key={o.value} label={o.count === undefined ? o.label : `${o.label} (${o.count})`} value={(value.on[f.id] ?? []).includes(o.value)} onChange={() => send(toggled(newest.current, f, o.value))} />)}
            </View>
          )))}
        {sorts.length > 1 ? <RadioGroup label="Order" value={sort!.value} onChange={(v) => send({ ...newest.current, sort: v })} options={sorts} /> : null}
        {all.length ? <Button label="Clear all" variant="secondary" onPress={() => send(cleared(newest.current))} /> : null}
      </Sheet>
    </View>
  );
}
