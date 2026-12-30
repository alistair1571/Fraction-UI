import { useEffect, useRef, useState } from 'react';
import { Pressable, Text as NativeText, View } from 'react-native';
import { Avatar } from '../avatar/avatar.native';
import { pieces } from '../combobox/find';
import { asked, fits, idsIn, parts, put, whole, type Named } from './named';
import { ease, Enter, useSay } from './motion.native';
import { useTokens } from './provider.native';

/** Names in a TextInput. React Native cannot say where the caret is, so the list opens under the field. */
export function useMentions({ value, people, onChange, onMentions }: { value: string; people: readonly Named[] | undefined; onChange: (value: string) => void; onMentions?: ((ids: string[]) => void) | undefined }) {
  const t = useTokens();
  const [caret, setCaret] = useState<number>();
  const [to, setTo] = useState<{ start: number; end: number }>();
  const now = people && caret !== undefined ? asked(value, caret) : undefined;
  const [shut, setShut] = useState(-1);
  const found = people && now && shut !== now.from ? fits(people, now.query, value) : [];
  const any = found.length > 0;
  const had = useRef(any);
  if (had.current !== any) { had.current = any; ease(t); }
  useSay(any ? `${found.length} ${found.length === 1 ? 'person' : 'people'} to name` : '', 700);
  const told = people ? idsIn(value, people).join('\n') : '';
  const tell = useRef(onMentions);
  useEffect(() => { tell.current = onMentions; });
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; if (!told) return; } tell.current?.(told ? told.split('\n') : []); }, [told]);
  const pick = (one: Named) => { const next = put(value, now!.from, caret!, one.name); onChange(next.text); setCaret(next.caret); setTo({ start: next.caret, end: next.caret }); };
  const named = people ? parts(value, people) : [];
  return {
    /** Goes on the TextInput, after value. Names have a ground, which needs the words as children. */
    field: people ? {
      onSelectionChange: (e: { nativeEvent: { selection: { start: number; end: number } } }) => { const s = e.nativeEvent.selection; setTo(undefined); setCaret(s.start === s.end ? s.start : undefined); if (!asked(value, s.start)) setShut(-1); },
      ...(to ? { selection: to } : {}),
      ...(named.some((x) => x.name) ? { value: undefined, children: <NativeText>{named.map((x) => (x.name ? <NativeText key={x.from} style={{ backgroundColor: t.color.sunken }}>{x.text}</NativeText> : x.text))}</NativeText> } : {}),
    } : {},
    typed: (next: string) => {
      const gone = whole(value, next, people);
      if (gone) setTo({ start: gone.caret, end: gone.caret });
      // The caret is told after the words, so until then it is worked out.
      setCaret((was) => (gone ? gone.caret : was === undefined ? next.length : Math.max(0, was + next.length - value.length)));
      return gone ? gone.text : next;
    },
    close: () => { if (now) setShut(now.from); },
    list: any ? (
      <Enter>
        <View accessibilityLabel="People to name" style={{ marginTop: t.space.tight, borderWidth: t.border.card, borderColor: t.color.line, borderRadius: t.radius.card, overflow: 'hidden', backgroundColor: t.color.surface }}>
          {found.map((p) => (
            <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={[p.name, p.detail].filter(Boolean).join(', ')} onPress={() => pick(p)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: t.space.related, minHeight: Math.max(t.size.row, t.target), paddingHorizontal: t.space.group, backgroundColor: pressed ? t.color.sunken : 'transparent' })}>
              <Avatar size="sm" name={p.name} {...(p.src ? { src: p.src } : {})} />
              <View style={{ flexShrink: 1 }}>
                <NativeText style={[t.text.small, { color: t.color.ink }]}>{pieces(p.name, now!.query).map((x, i) => <NativeText key={i} style={x.on || !now!.query ? t.text.strong : null}>{x.text}</NativeText>)}</NativeText>
                {p.detail ? <NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>{p.detail}</NativeText> : null}
              </View>
            </Pressable>
          ))}
        </View>
      </Enter>
    ) : null,
  };
}
