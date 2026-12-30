import { useState } from 'react';
import { Pressable, ScrollView, Text as NativeText, View } from 'react-native';
import { Button } from '../button/button.native';
import { Glyph } from '../icon/icon.native';
import { Input } from '../input/input.native';
import { MenuList } from '../shared/menu-list.native';
import { Month } from '../shared/month.native';
import { ease, Enter, useMoved } from '../shared/motion.native';
import { Options } from '../shared/options.native';
import { Popup, useAfter } from '../shared/popup.native';
import { Layout, useTokens } from '../shared/provider.native';
import { Text } from '../text/text.native';
import { cleared, toggled, type FilterToolbarProps, type FilterValue } from './filter-toolbar.props';
import { answer, answerOf, change, howOf, rulesOf, sentenceOf, takesOne, wayWords, waysOf, without } from './rules';

type Filter = NonNullable<FilterToolbarProps['filters']>[number];

/** What is on, as sentences on one line that scrolls. How and the answer open from the bottom of the screen. */
export function Sentences({ filters, value, change: send, latest }: { filters: Filter[]; value: FilterValue; change: (next: FilterValue) => void; latest: () => FilterValue }) {
  const t = useTokens();
  const [adding, setAdding] = useState<string>();
  const [more, setMore] = useState(false);
  const [ways, setWays] = useState<Filter>();
  const [asked, setAsked] = useState<Filter>();
  const [open, setOpen] = useState<'ways' | 'answer'>();
  const [text, setText] = useState('');
  const [after, flush] = useAfter();
  const rules = rulesOf(value, filters, adding);
  const moved = useMoved(rules.length);
  const rest = filters.filter((f) => !rules.includes(f));
  const ask = (f: Filter) => { setAsked(f); setText(value.on[f.id]?.[0] ?? ''); setOpen('answer'); };
  const done = () => { setOpen(undefined); setAdding(undefined); const f = asked; if (f && !(latest().on[f.id] ?? []).length && f.id in latest().on) { ease(t); send(without(latest(), f.id)); } };
  const wait = t.reducedMotion ? 0 : t.motion.effect.ms;
  const pick = (f: Filter, v: string) => { send(answer(latest(), f.id, [v])); setTimeout(() => { setOpen(undefined); setAdding(undefined); }, wait); };
  const high = Math.max(t.size.controlLg, t.target);
  const part = { minHeight: high, justifyContent: 'center', paddingHorizontal: t.space.tight } as const;
  const listed = asked && (asked.options?.length || !asked.takes || asked.takes === 'choice');
  const fine = text.trim() !== '' && Number.isFinite(Number(text));
  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel={`Filters on, ${rules.length}`} contentContainerStyle={{ alignItems: 'center', gap: t.space.tight }}>
        {rules.map((f) => {
          const how = howOf(value, f), words = answerOf(f, value.on[f.id] ?? []);
          return (
            <Enter key={f.id} still={!moved}>
              <View style={{ flexDirection: 'row', alignItems: 'center', borderRadius: t.radius.tag, paddingLeft: t.space.related, backgroundColor: t.color.soft }}>
                <NativeText style={[t.text.small, { color: t.color.inkMuted }]}>{f.label}</NativeText>
                <Pressable accessibilityRole={waysOf(f).length > 1 ? 'button' : 'text'} accessibilityLabel={waysOf(f).length > 1 ? `${f.label}, ${wayWords[how]}, change how` : wayWords[how]} disabled={waysOf(f).length < 2} onPress={() => { setWays(f); setOpen('ways'); }} style={({ pressed }) => ({ ...part, opacity: pressed ? 0.6 : 1 })}><NativeText style={[t.text.small, { color: t.color.inkMuted }]}>{wayWords[how]}</NativeText></Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={`${f.label}, ${words || 'choose'}`} onPress={() => ask(f)} style={({ pressed }) => ({ ...part, opacity: pressed ? 0.6 : 1 })}><NativeText style={[t.text.strong, { color: words ? t.color.ink : t.color.inkMuted }]}>{words || 'Choose'}</NativeText></Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${sentenceOf(value, f)}`} onPress={() => { ease(t); setAdding(undefined); send(without(latest(), f.id)); }} style={({ pressed }) => ({ ...part, minWidth: t.size.controlSm, alignItems: 'center', opacity: pressed ? 0.6 : 1 })}><Glyph name="close" size="sm" color={t.color.inkMuted} /></Pressable>
              </View>
            </Enter>
          );
        })}
        {rest.length ? <Pressable accessibilityRole="button" accessibilityLabel="Add a filter" onPress={() => setMore(true)} style={({ pressed }) => ({ ...part, flexDirection: 'row', alignItems: 'center', gap: t.space.tight, opacity: pressed ? 0.6 : 1 })}><Glyph name="add" size="sm" color={t.color.ink} /><NativeText style={[t.text.strong, { color: t.color.ink }]}>Add a filter</NativeText></Pressable> : null}
        {rules.some((f) => value.on[f.id]?.length) ? <Pressable accessibilityRole="button" onPress={() => { ease(t); setAdding(undefined); send(cleared(latest())); }} style={({ pressed }) => ({ ...part, opacity: pressed ? 0.6 : 1 })}><NativeText style={[t.text.strong, { color: t.color.ink }]}>Clear all</NativeText></Pressable> : null}
      </ScrollView>
      <MenuList title="Add a filter" open={more} onClose={() => setMore(false)} items={rest.map((f) => ({ label: f.label, onPress: () => { ease(t); setAdding(f.id); ask(f); } }))} />
      <MenuList title={ways?.label ?? ''} open={open === 'ways'} onClose={() => setOpen(undefined)} items={ways ? waysOf(ways).map((w) => ({ label: wayWords[w], chosen: w === howOf(value, ways), onPress: () => send(change(latest(), ways.id, w)) })) : []} />
      <Popup label={asked?.label ?? ''} visible={open === 'answer'} onClose={done} onGone={flush}>
        {asked ? <>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: t.space.group, paddingTop: t.space.inset, paddingBottom: t.space.tight }}>
            <Text kind="heading" level={2}>{`${asked.label} ${wayWords[howOf(value, asked)]}`}</Text>
            {listed && !takesOne(asked) ? <Layout.Provider value={{ row: true, stretch: false }}><Button size="sm" label="Done" onPress={done} /></Layout.Provider> : null}
          </View>
          {listed
            ? <Options several={!takesOne(asked)} items={(asked.options ?? []).map((o) => ({ value: o.value, label: o.label, on: (value.on[asked.id] ?? []).includes(o.value), ...(o.count === undefined ? {} : { detail: String(o.count) }) }))} onPick={(v) => { if (takesOne(asked)) pick(asked, v); else { const next = toggled(latest(), asked, v); if (!next.on[asked.id]!.length) setAdding(asked.id); send(next); } }} />
            : asked.takes === 'date' ? <View style={{ paddingHorizontal: t.space.group }}><Month value={value.on[asked.id]?.[0] ?? null} locale="en-GB" onPick={(day) => pick(asked, day)} /></View>
            : <View style={{ gap: t.space.group, padding: t.space.group }}><Input type="number" label={asked.label} value={text} onChange={setText} /><Button label="Use" size="lg" fullWidth disabled={!fine} onPress={() => { const v = text.trim(); setOpen(undefined); after(() => { setAdding(undefined); send(answer(latest(), asked.id, [v])); }); }} /></View>}
        </> : null}
      </Popup>
    </>
  );
}
