import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { FlatList, Pressable, Text as NativeText, TextInput, useWindowDimensions, View } from 'react-native';
import { FieldContext } from '../form-field/field-context';
import { Button } from '../button/button.native';
import { Glyph } from '../icon/icon.native';
import { Box, Typed } from './box.native';
import { Enter } from './motion.native';
import { Popup } from './popup.native';
import { Layout, useTokens } from './provider.native';
import { Spinner } from './spinner.native';

export interface Item { value: string; label: string; detail?: string | undefined; marked?: { text: string; on: boolean }[]; on?: boolean; disabled?: boolean | undefined; more?: boolean | undefined; /** A picture before the words. */ lead?: ReactNode; /** Draws a line above. */ apart?: boolean | undefined }

/** The answers, as rows to press. start is the row to begin at. */
export function Options({ items, onPick, several, start }: { items: Item[]; onPick: (value: string) => void; several?: boolean; /** The detail sits at the end of one line. All rows are then the same height, so the list can open at start. */ start?: number }) {
  const t = useTokens();
  const beside = start !== undefined;
  const row = Math.max(t.size.row, t.target) * (beside ? Math.max(1, t.fontScale) : 1);
  return (
    <FlatList
      data={items}
      keyExtractor={(o) => o.value}
      initialNumToRender={20}
      keyboardShouldPersistTaps="handled"
      style={{ flexGrow: 0, flexShrink: 1 }}
      {...(start && start > 0 ? { initialScrollIndex: Math.max(0, start - 2), getItemLayout: (_: unknown, index: number) => ({ length: row, offset: row * index, index }) } : {})}
      renderItem={({ item: o, index }) => (
        <Pressable
          accessibilityRole={o.more ? 'button' : several ? 'checkbox' : 'radio'}
          accessibilityLabel={[o.label, o.detail].filter(Boolean).join(', ')}
          accessibilityState={{ disabled: !!o.disabled, ...(o.more ? { expanded: false } : { checked: !!o.on }) }}
          disabled={o.disabled}
          onPress={() => onPick(o.value)}
          style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.space.group, minHeight: row, paddingVertical: t.space.related, paddingHorizontal: t.space.group }, beside && { height: row, paddingVertical: 0 }, !!o.lead && { justifyContent: 'flex-start' }, !!o.apart && index > 0 && { borderTopWidth: t.border.divider, borderColor: t.color.line }, pressed && { backgroundColor: t.color.sunken }]}
        >
          {o.lead}
          <View style={{ flexShrink: 1, gap: t.space.pair, ...(o.lead ? { flexGrow: 1 } : {}) }}>
            {o.marked
              ? <NativeText style={[t.text.small, { color: t.color.ink }]}>{o.marked.map((x, i) => (x.on ? <NativeText key={i} style={t.text.strong}>{x.text}</NativeText> : x.text))}</NativeText>
              : <NativeText style={[t.text.strong, { color: o.disabled ? t.color.inkMuted : t.color.ink }]}>{o.label}</NativeText>}
            {o.detail && !beside ? <NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>{o.detail}</NativeText> : null}
          </View>
          {beside && o.detail ? <NativeText style={[t.text.caption, { flex: 1, textAlign: 'right', color: t.color.inkMuted }]}>{o.detail}</NativeText> : null}
          {o.on ? <Enter as="pop"><Glyph name="check" color={t.color.ink} /></Enter> : o.more ? <Glyph name="forward" color={t.color.inkMuted} /> : null}
        </Pressable>
      )}
    />
  );
}

/** A panel nearly as tall as the screen, with a field on top that finds things. It keeps its height, so the list does not jump as it narrows. */
export function FindPanel({ name, visible, query, placeholder, numeric, busy, head, note, items, several, onType, onPick, onClose, onGone }: { name: string; visible: boolean; query: string; placeholder?: string | undefined; numeric?: boolean; busy?: boolean; head?: ReactNode; note?: ReactNode; items: Item[]; several?: boolean; onType: (text: string) => void; onPick: (value: string) => void; onClose: () => void; onGone?: () => void }) {
  const t = useTokens();
  const { height } = useWindowDimensions();
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  // Focus waits for the panel, or Android leaves the keyboard down.
  useEffect(() => { if (!visible) return; const timer = setTimeout(() => field.current?.focus(), t.motion.effectFast.ms); return () => clearTimeout(timer); }, [visible, t.motion.effectFast.ms]);
  return (
    <Popup label={name} visible={visible} onClose={onClose} {...(onGone ? { onGone } : {})}>
      <FieldContext.Provider value={null}>
        <View style={{ height: height * 0.8, flexShrink: 1 }}>
          <View style={{ gap: t.space.group, padding: t.space.group, paddingBottom: t.space.related }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: t.size.controlSm }}>
              <NativeText accessibilityRole="header" style={[t.text.strong, { flexShrink: 1, color: t.color.ink }]}>{name}</NativeText>
              {several && <Layout.Provider value={{ row: true, stretch: false }}><Button size="sm" label="Done" onPress={onClose} /></Layout.Provider>}
            </View>
            <Box lit onPress={() => field.current?.focus()}>
              <Glyph name="search" color={t.color.inkMuted} />
              <Typed inputRef={field} label={name} value={query} onChangeText={onType} placeholder={placeholder ?? 'Search'} returnKeyType="search" {...(numeric ? { keyboardType: 'numbers-and-punctuation' } : {})} onSubmitEditing={() => { const first = items.find((x) => !x.disabled); if (query.trim() && first) onPick(first.value); }} submitBehavior="submit" />
              {busy && <Spinner color={t.color.inkMuted} />}
            </Box>
          </View>
          {head}
          <Options items={items} onPick={onPick} {...(several ? { several } : {})} />
          {note ? <Note>{note}</Note> : null}
        </View>
      </FieldContext.Provider>
    </Popup>
  );
}

/** What the list has to say for itself, such as that nothing matches. */
export function Note({ children }: { children: ReactNode }) {
  const t = useTokens();
  return <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: t.space.related, padding: t.space.group }}><Layout.Provider value={{ row: true, stretch: false }}>{typeof children === 'string' ? <Words>{children}</Words> : children}</Layout.Provider></View>;
}
export function Words({ children, tone = 'inkMuted' }: { children: ReactNode; tone?: 'inkMuted' | 'negative' | 'positive' }) { const t = useTokens(); return <NativeText style={[t.text.caption, { flexShrink: 1, color: t.color[tone] }]}>{children}</NativeText>; }
/** A reason, with its icon. It rises into place. */
export function Reason({ children }: { children: string }) {
  const t = useTokens();
  return <Enter><View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight }}><Glyph name="error" size="sm" color={t.color.negative} /><Words tone="negative">{children}</Words></View></Enter>;
}
