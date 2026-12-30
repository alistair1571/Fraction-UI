import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Pressable, Text as NativeText, View } from 'react-native';
import { FormField } from '../form-field/form-field.native';
import { Glyph } from '../icon/icon.native';
import { Input } from '../input/input.native';
import { Fold as Room } from '../shared/fold.native';
import { animate, ease, useSay } from '../shared/motion.native';
import { Boxed, Layout, useTokens } from '../shared/provider.native';
import { wordsOf } from '../shared/words';
import type { AccordionProps } from './accordion.props';

/** A line of words with what was looked for picked out. */
function Marked({ text, words }: { text: string; words: string }) {
  const t = useTokens();
  const at = words ? text.toLowerCase().indexOf(words) : -1;
  if (at < 0) return <>{text}</>;
  return <>{text.slice(0, at)}<NativeText style={{ backgroundColor: t.color.line, textDecorationLine: 'underline' }}>{text.slice(at, at + words.length)}</NativeText>{text.slice(at + words.length)}</>;
}

function Fold({ title, value, start, first, want, words = '', children }: { title: string; value?: string; start: boolean; first: boolean; /** Opened or shut from outside, as something is looked for. */ want?: boolean | undefined; words?: string; children: ReactNode }) {
  const t = useTokens();
  const { edge } = useContext(Layout);
  const [open, setOpen] = useState(start);
  useEffect(() => { if (want !== undefined) setOpen(want); }, [want]);
  const turn = useRef(new Animated.Value(start ? 1 : 0)).current;
  useEffect(() => {
    const move = animate(turn, open ? 1 : 0, t, 'moveFast', { layout: true });
    move.start();
    return () => move.stop();
  }, [open, turn, t.reducedMotion, t.motion]);
  const boxed = useContext(Boxed);
  const side = edge === 'flush' || !boxed ? t.space.inset : 0;
  return (
    <View style={{ borderColor: t.color.line, borderTopWidth: first ? 0 : t.border.divider }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[title, value].filter(Boolean).join(', ')}
        accessibilityState={{ expanded: open }}
        onPress={() => { ease(t); setOpen(!open); }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.group, minHeight: Math.max(t.size.row, t.target), paddingVertical: t.space.related, paddingHorizontal: side }}
      >
        <NativeText style={[t.text.strong, { flex: 1, color: t.color.ink }]}><Marked text={title} words={words} /></NativeText>
        {value ? <NativeText style={[t.text.strong, { color: t.color.ink, fontVariant: ['tabular-nums'] }]}>{value}</NativeText> : null}
        <Animated.View style={{ transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}><Glyph name="expand" color={t.color.accent} /></Animated.View>
      </Pressable>
      {open ? <Animated.View style={{ opacity: turn, paddingLeft: side, paddingRight: side + t.size.iconMd + t.space.group, paddingBottom: t.space.group }}><Layout.Provider value={{ row: false, stretch: true }}>{children}</Layout.Provider></Animated.View> : null}
    </View>
  );
}

export function Accordion({ items, startOpen = [], title, more, find = false }: AccordionProps) {
  const t = useTokens();
  const boxed = useContext(Boxed);
  const [query, setQuery] = useState('');
  const [used, setUsed] = useState(false);
  const words = query.trim().toLowerCase();
  const hits = items.map((x) => { const inside = !!words && wordsOf(x.content).toLowerCase().includes(words); return { inside, here: !words || inside || `${x.title} ${x.value ?? ''}`.toLowerCase().includes(words) }; });
  const left = hits.filter((h) => h.here).length;
  const top = Math.max(0, hits.findIndex((h) => h.here));
  useSay(words ? (left ? `${left} of ${items.length} questions` : 'No question has those words') : '', 600);
  const folds = (
    <View style={boxed ? undefined : { overflow: 'hidden', borderWidth: left ? t.border.card : 0, borderColor: t.color.line, borderRadius: t.radius.card, backgroundColor: t.color.surface }}>{items.map((x, i) => {
      const fold = <Fold key={x.title} title={x.title} {...(x.value ? { value: x.value } : {})} start={startOpen.includes(i)} first={i <= top} want={used ? hits[i]!.inside : undefined} words={words}>{x.content}</Fold>;
      return find ? <Room key={x.title} open={hits[i]!.here}>{fold}</Room> : fold;
    })}</View>
  );
  if (!title && !find) return folds;
  const muted = [t.text.small, { color: t.color.inkMuted }];
  return (
    <Layout.Provider value={{ row: false, stretch: true }}>
      <View style={{ gap: t.space.group }}>
        {title ? <NativeText accessibilityRole="header" style={[t.text.title, { color: t.color.ink }]}>{title}</NativeText> : null}
        {find ? <FormField label="Find a question"><Input type="search" value={query} onChange={(x) => { setUsed(true); setQuery(x); }} /></FormField> : null}
        {folds}
        {words && !left ? <NativeText style={muted}>No question has those words.</NativeText> : null}
        {more ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: t.space.tight }}>{words && !left ? null : <NativeText style={muted}>Not here?</NativeText>}{more}</View> : null}
      </View>
    </Layout.Provider>
  );
}
