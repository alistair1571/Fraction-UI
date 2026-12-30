import { useRef, useState, type ReactNode } from 'react';
import { Animated, Pressable, ScrollView, Text as NativeText, TextInput, View } from 'react-native';
import { Button } from '../button/button.native';
import { Tick } from '../checkbox/tick.native';
import { DetailsList } from '../details-list/details-list.native';
import { Glyph } from '../icon/icon.native';
import { InlineEdit } from '../inline-edit/inline-edit.native';
import { ListRow } from '../list-row/list-row.native';
import type { ListRowProps } from '../list-row/list-row.props';
import { Menu } from '../menu/menu.native';
import { Acts, Chosen } from '../shared/chosen.native';
import { ease, Enter, useFollow, useSay } from '../shared/motion.native';
import { Layout, useGo, useTokens } from '../shared/provider.native';
import { Skeleton } from '../skeleton/skeleton.native';
import { drawnIn, places, rawIn, toneIn, totalOf, wayOf, type Column, type Row, type TableProps, type Within } from './table.props';
import { useTable, type It } from './use-table';

function Turn({ open, by = 90, name }: { open: boolean; by?: number; name: 'forward' | 'expand' }) {
  const t = useTokens();
  const at = useFollow(open ? 1 : 0, 'moveFast');
  return <Animated.View style={{ transform: [{ rotate: at.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${by}deg`] }) }] }}><Glyph name={name} size="sm" color={t.color.inkMuted} /></Animated.View>;
}

/** What is chosen and what can be done to it. It takes the place of the sorting line, so it is in view when a long list starts. */
function Picked({ it, actions = [] }: { it: It; actions?: TableProps['actions'] }) {
  const t = useTokens();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: t.space.related, paddingVertical: t.space.tight, paddingHorizontal: t.space.inset }}>
      <Chosen count={it.count} words="chosen" said={`${it.count} chosen`} />
      <Acts actions={actions.map((a) => ({ ...a, onPress: () => it.run(a) }))} />
    </View>
  );
}

/** On a phone each row is a ListRow. */
function Phone({ it, label, columns, onSelect, actions, totals, bare }: TableProps & Within & { it: It }) {
  const t = useTokens();
  const [choosing, setChoosing] = useState(it.count > 0);
  const to = places(columns);
  const now = columns.find((c) => c.id === it.sort?.by);
  const sorts = columns.filter((c) => c.sort !== false);
  const line = { borderColor: t.color.line, borderTopWidth: t.border.divider };
  const draw = (row: Row, level: number, i: number): ReactNode => {
    const inside = columns.filter((c) => (c !== to.title && to.inside.includes(c)) || it.can(c));
    const opens = row.href !== undefined || !!row.onPress;
    const holds = !opens && (inside.length > 0 || !!row.rows);
    const open = it.isOpen(row.id);
    const title = it.text(row, to.title) || 'No name';
    // A row that goes somewhere cannot also open, so what would be inside is said under the title.
    const facts = { title, detail: [to.detail, ...(opens ? inside : [])].map((c) => c && it.text(row, c)).filter(Boolean).join(', ') || undefined, value: to.value && (it.text(row, to.value) || undefined), valueDetail: to.valueDetail && (it.text(row, to.valueDetail) || undefined) };
    const tone = to.valueDetail && toneIn(row.cells[to.valueDetail.id]);
    const face = { ...facts, ...(tone ? { valueTone: tone } : {}) } as ListRowProps;
    const said = [facts.title, facts.detail, facts.value, facts.valueDetail].filter(Boolean).join(', ');
    const picks = choosing && !!onSelect && !level;
    const on = it.chosen.has(row.id);
    const wrap = { flexDirection: 'row', alignItems: 'center' } as const;
    return (
      <View key={row.id} style={i ? line : undefined}>
        {picks ? (
          <Pressable accessibilityRole="checkbox" accessibilityLabel={said} accessibilityState={{ checked: on }} onPress={() => it.choose(row.id)} style={[wrap, { paddingLeft: t.space.inset, backgroundColor: on ? t.color.sunken : 'transparent' }]}><Tick on={on} /><View pointerEvents="none" style={{ flex: 1 }}><ListRow {...face} /></View></Pressable>
        ) : holds ? (
          <Pressable accessibilityRole="button" accessibilityLabel={said} accessibilityState={{ expanded: open }} onPress={() => { ease(t); it.set(row.id, !open); }} style={({ pressed }) => [wrap, { paddingRight: t.space.inset, backgroundColor: pressed ? t.color.sunken : 'transparent' }]}><View pointerEvents="none" style={{ flex: 1 }}><ListRow {...face} /></View><Turn name="expand" by={180} open={open} /></Pressable>
        ) : <ListRow {...face} {...((row.href !== undefined ? { href: row.href } : row.onPress ? { onPress: row.onPress } : {}) as object)} />}
        {holds && open ? (
          <View>
            {inside.length ? <View style={{ paddingHorizontal: t.space.inset, paddingTop: t.space.tight, paddingBottom: t.space.group }}><DetailsList label={title} items={inside.map((c) => ({ label: c.label, value: it.text(row, c), show: it.can(c) ? <InlineEdit label={c.label} value={rawIn(it.cellOf(row, c))} onSave={(text) => it.save(row, c, text)} /> : drawnIn(row.cells[c.id]) }))} /></View> : null}
            {row.rows ? <View style={[line, { marginLeft: t.space.inset }]}>{row.rows.map((x, k) => draw(x, level + 1, k))}</View> : null}
          </View>
        ) : null}
      </View>
    );
  };
  return (
    <View>
      <View style={{ minHeight: t.size.row, justifyContent: 'center', borderColor: t.color.line, borderBottomWidth: t.border.divider }}>
        {it.count && !bare ? <Picked it={it} actions={actions} /> : (
          <Layout.Provider value={{ row: true, stretch: false }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: t.space.related, paddingVertical: t.space.tight, paddingHorizontal: t.space.inset }}>
              {sorts.length ? <Menu label={now ? `By ${now.label.toLowerCase()}` : 'Sort'} look="button" size="sm" items={sorts.map((c) => ({ label: c.label, chosen: c === now, ...(c === now ? { detail: wayOf(c.kind, it.sort!.down) } : {}), onPress: () => { ease(t); it.press(c); } }))} /> : <View />}
              {onSelect ? <Button size="sm" variant="quiet" label={choosing ? 'Done' : 'Choose'} about={label} onPress={() => { ease(t); if (choosing) it.clear(); setChoosing(!choosing); }} /> : null}
            </View>
          </Layout.Provider>
        )}
      </View>
      <View accessibilityRole="list" accessibilityLabel={label} style={{ opacity: it.waiting ? 0.5 : 1 }}>{it.list.map((row, i) => draw(row, 0, i))}</View>
      {totals ? <View style={[line, { padding: t.space.inset }]}><DetailsList label="Totals" items={columns.filter((c) => totals[c.id] !== undefined).map((c) => ({ label: totalOf(c), value: totals[c.id]! }))} /></View> : null}
    </View>
  );
}

function Field({ start, column, onDone }: { start: string; column: Column; onDone: (text: string) => void }) {
  const t = useTokens();
  const [text, setText] = useState(start);
  const over = useRef(false);
  const done = () => { if (!over.current) { over.current = true; onDone(text); } };
  return <TextInput autoFocus selectTextOnFocus accessibilityLabel={column.label} value={text} onChangeText={setText} onBlur={done} onSubmitEditing={done} keyboardType={column.kind === 'number' ? 'numbers-and-punctuation' : 'default'} style={[t.text.small, { flex: 1, padding: 0, color: t.color.ink, textAlign: column.kind === 'number' ? 'right' : 'left' }]} />;
}

/** On a tablet it is a table, as on the web. */
function Wide({ it, label, columns, onSelect, actions, totals, size, bare, pickAll = 'Choose all', pickOf = 'Choose' }: TableProps & Within & { it: It }) {
  const t = useTokens();
  const go = useGo();
  const [edit, setEdit] = useState<{ id: string; column: string }>();
  const high = size === 'sm' ? t.size.controlMd : t.size.row;
  const cell = (c: Column) => ({ flexGrow: c.width === 'wide' ? 2 : c.width === 'narrow' ? 0 : 1, flexShrink: 0, flexBasis: c.width === 'narrow' ? t.size.row * 2 : c.width === 'wide' ? t.size.row * 4 : t.size.row * 2.6, paddingHorizontal: t.space.group, justifyContent: 'center', alignItems: c.kind === 'number' ? 'flex-end' : 'flex-start' }) as const;
  const line = { flexDirection: 'row', minHeight: high, borderColor: t.color.line, paddingHorizontal: t.space.related } as const;
  const pick = { width: t.target, alignItems: 'center', justifyContent: 'center' } as const;
  return (
    <View>
      <ScrollView horizontal contentContainerStyle={{ flexGrow: 1 }} showsHorizontalScrollIndicator={false}>
        <View accessibilityLabel={label} style={{ flexGrow: 1 }}>
          <View style={[line, { borderBottomWidth: t.border.divider }]}>
            {onSelect ? <Pressable accessibilityRole="checkbox" accessibilityLabel={pickAll} accessibilityState={{ checked: it.count && !it.all ? 'mixed' : it.all }} onPress={it.chooseAll} style={pick}><Tick on={it.all} mixed={it.count > 0 && !it.all} /></Pressable> : null}
            {columns.map((c) => {
              const on = it.sort?.by === c.id;
              const name = <NativeText style={[t.text.caption, { color: on ? t.color.ink : t.color.inkMuted }]}>{c.label}</NativeText>;
              return c.sort === false ? <View key={c.id} style={cell(c)}>{name}</View> : (
                <Pressable key={c.id} accessibilityRole="button" accessibilityLabel={`Sort by ${c.label}`} accessibilityValue={on ? { text: wayOf(c.kind, it.sort!.down) } : {}} onPress={() => { ease(t); it.press(c); }} style={cell(c)}>
                  <View style={{ flexDirection: c.kind === 'number' ? 'row-reverse' : 'row', alignItems: 'center', gap: t.space.pair }}>{name}{on ? <Enter as="pop"><Turned down={it.sort!.down} /></Enter> : null}</View>
                </Pressable>
              );
            })}
          </View>
          <View style={{ opacity: it.waiting ? 0.5 : 1 }}>
            {it.lines.map(({ item: row, level, open }, i) => {
              const on = it.chosen.has(row.id);
              const press = row.href !== undefined ? () => go(row.href!) : row.onPress ?? (open !== undefined ? () => { ease(t); it.set(row.id, !open); } : undefined);
              const name = it.text(row, columns[0]!);
              return (
                <Pressable key={row.id} disabled={!press} onPress={press} accessible={!!press} accessibilityRole={row.href !== undefined ? 'link' : 'button'} accessibilityLabel={`${level ? `Level ${level + 1}, ` : ''}${columns.map((c) => `${c.label} ${it.text(row, c) || 'none'}`).join(', ')}`} accessibilityState={open === undefined ? {} : { expanded: open }} style={({ pressed }) => [line, { borderTopWidth: i ? t.border.divider : 0, backgroundColor: on || pressed ? t.color.sunken : 'transparent' }]}>
                  {onSelect ? level ? <View style={pick} /> : <Pressable accessibilityRole="checkbox" accessibilityLabel={`${pickOf} ${name}`} accessibilityState={{ checked: on }} onPress={() => it.choose(row.id)} style={pick}><Tick on={on} /></Pressable> : null}
                  {columns.map((c, k) => {
                    const problem = it.problem(row, c);
                    const text = it.text(row, c);
                    const editing = edit?.id === row.id && edit.column === c.id;
                    const words = <NativeText style={[k || level ? t.text.small : t.text.strong, { flexShrink: 1, color: !text || it.saving(row, c) ? t.color.inkMuted : t.color.ink, fontVariant: ['tabular-nums'] }]}>{text || '–'}</NativeText>;
                    const drawn = drawnIn(it.cellOf(row, c));
                    const body = (
                      <>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.related, ...(!k && it.nested ? { paddingLeft: level * t.space.block } : {}) }}>
                          {!k && it.nested ? <View style={{ width: t.size.iconSm }}>{open !== undefined ? <Turn name="forward" open={open} /> : null}</View> : null}
                          {editing ? <Field start={rawIn(it.cellOf(row, c))} column={c} onDone={(x) => { setEdit(undefined); void it.save(row, c, x); }} /> : drawn && typeof drawn !== 'string' && typeof drawn !== 'number' ? drawn : words}
                        </View>
                        {problem && !editing ? <NativeText accessibilityRole="alert" style={[t.text.caption, { color: t.color.negative }]}>{problem}</NativeText> : null}
                      </>
                    );
                    return it.can(c) && !editing ? <Pressable key={c.id} accessibilityRole="button" accessibilityLabel={`${c.label} of ${name}, ${text || 'none'}`} accessibilityHint="Changes it" onPress={() => setEdit({ id: row.id, column: c.id })} style={cell(c)}>{body}</Pressable> : <View key={c.id} style={cell(c)}>{body}</View>;
                  })}
                </Pressable>
              );
            })}
          </View>
          {totals ? <View style={[line, { borderTopWidth: t.border.divider }]}>{onSelect ? <View style={pick} /> : null}{columns.map((c, k) => <View key={c.id} style={cell(c)}><NativeText style={[t.text.strong, { color: t.color.ink, fontVariant: ['tabular-nums'] }]}>{totals[c.id] ?? (k ? '' : 'Total')}</NativeText></View>)}</View> : null}
        </View>
      </ScrollView>
      {it.count && !bare ? <Enter style={{ borderColor: t.color.line, borderTopWidth: t.border.divider }}><Picked it={it} actions={actions} /></Enter> : null}
    </View>
  );
}
function Turned({ down }: { down: boolean }) {
  const t = useTokens();
  const at = useFollow(down ? 1 : 0, 'moveFast');
  return <Animated.View style={{ transform: [{ rotate: at.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}><Glyph name="send" size="sm" color={t.color.ink} /></Animated.View>;
}

export function Table(props: TableProps) { return <Grid {...props} />; }

export function Grid(props: TableProps & Within) {
  const t = useTokens();
  const it = useTable(props);
  useSay(it.said);
  if (props.loading && !props.rows.length) return <Skeleton label={props.label} shape="rows" count={5} />;
  if (!props.rows.length && props.empty !== undefined) return <>{props.empty}</>;
  return t.width < t.breakpoints.medium ? <Phone {...props} it={it} /> : <Wide {...props} it={it} />;
}
