import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text as NativeText, View } from 'react-native';
import { Avatar } from '../avatar/avatar.native';
import { find } from '../combobox/find';
import { Glyph } from '../icon/icon.native';
import { choosing, inOrder, isLong, kindOf, type MenuItem, type MenuProps } from '../menu/menu.props';
import { Enter } from './motion.native';
import { FindPanel } from './options.native';
import { Popup, useAfter } from './popup.native';
import { useGo, useTokens } from './provider.native';

/** The list of actions from the bottom of the screen, for Menu and SplitButton. */
export function MenuList({ title, items, person, open, onClose }: { title: string; items: MenuItem[]; person?: MenuProps['person']; open: boolean; onClose: () => void }) {
  const t = useTokens();
  const go = useGo();
  const [after, flush] = useAfter();
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string>();
  useEffect(() => { if (open) { setQuery(''); setPicked(undefined); } }, [open]);
  const kind = kindOf(items, person);
  const choose = (item: MenuItem) => {
    // The tick is seen on the new one before the list goes.
    if (item.chosen !== undefined && item.href === undefined && !t.reducedMotion) { setPicked(item.label); item.onPress?.(); setTimeout(onClose, t.motion.effect.ms); return; }
    onClose(); after(() => (item.href !== undefined ? go(item.href) : item.onPress?.())); };
  const shown = inOrder(items);
  const destroys = shown.findIndex((x) => x.tone);
  const face = (item: MenuItem) => (item.face ? <Avatar size="sm" kind={kind} {...item.face} /> : null);
  if (isLong(items)) {
    // What stands apart, such as New team, is always there.
    const rows = shown.map((x) => ({ value: x.label, label: x.label, ...(x.detail ? { detail: x.detail } : {}), disabled: x.disabled, on: !!x.chosen, lead: face(x), apart: x.apart }));
    const found = [...find(rows.filter((x) => !x.apart), query), ...rows.filter((x) => x.apart)] as typeof rows;
    return (
      <FindPanel
        name={title}
        visible={open}
        query={query}
        items={found}
        note={query && !found.some((x) => !x.apart) ? `No match for “${query}”` : undefined}
        onType={setQuery}
        onPick={(value) => { const item = shown.find((x) => x.label === value)!; onClose(); after(() => (item.href !== undefined ? go(item.href) : item.onPress?.())); }}
        onClose={onClose}
        onGone={flush}
      />
    );
  }
  return (
    <Popup label={title} visible={open} onClose={onClose} onGone={flush}>
      {person && !choosing(items) ? (
        <View accessible accessibilityRole="header" accessibilityLabel={[person.name, person.detail].filter(Boolean).join(', ')} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.group, padding: t.space.inset, paddingBottom: t.space.group }}>
          <Avatar name={person.name} {...(person.src ? { src: person.src } : {})} />
          <View style={{ flexShrink: 1, gap: t.space.pair }}>
            <NativeText style={[t.text.strong, { color: t.color.ink }]}>{person.name}</NativeText>
            {person.detail ? <NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>{person.detail}</NativeText> : null}
          </View>
        </View>
      ) : <NativeText accessibilityRole="header" style={[t.text.heading, { color: t.color.ink, paddingHorizontal: t.space.inset, paddingTop: t.space.inset, paddingBottom: t.space.tight }]}>{title}</NativeText>}
      <ScrollView style={{ flexGrow: 0, flexShrink: 1 }}>
        {shown.map((item, i) => {
          const on = picked === undefined || item.chosen === undefined ? item.chosen : picked === item.label;
          const color = item.disabled ? t.color.inkMuted : item.tone ? t.color.negative : t.color.ink;
          return (
            <View key={item.label} style={i > 0 && (i === destroys || item.apart) ? { marginTop: t.space.tight, paddingTop: t.space.tight, borderColor: t.color.line, borderTopWidth: t.border.divider } : undefined}>
              <Pressable
                accessibilityRole={item.chosen === undefined ? 'menuitem' : 'radio'}
                accessibilityLabel={[item.label, item.detail].filter(Boolean).join(', ')}
                accessibilityState={{ disabled: !!item.disabled, ...(item.chosen === undefined ? {} : { checked: !!on }) }}
                disabled={item.disabled}
                onPress={() => choose(item)}
                style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: t.space.group, minHeight: Math.max(t.size.row, t.target), paddingVertical: t.space.related, paddingHorizontal: t.space.inset }, pressed && { backgroundColor: t.color.sunken }]}
              >
                {item.face ? face(item) : item.icon ? <Glyph name={item.icon} color={item.tone ? color : t.color.inkMuted} /> : null}
                <View style={{ flex: 1, gap: t.space.pair }}>
                  <NativeText style={[t.text.strong, { color }]}>{item.label}</NativeText>
                  {item.detail ? <NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>{item.detail}</NativeText> : null}
                </View>
                {on ? <Enter as="pop" still={!picked}><Glyph name="check" color={t.color.ink} /></Enter> : null}
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </Popup>
  );
}
