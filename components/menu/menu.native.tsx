import { useState } from 'react';
import { Text as NativeText, View } from 'react-native';
import { Avatar } from '../avatar/avatar.native';
import { Glyph } from '../icon/icon.native';
import { useOpenWhenHeld } from '../shared/held.native';
import { MenuList } from '../shared/menu-list.native';
import { Enter, Press, useMoved } from '../shared/motion.native';
import { useHug, useTokens } from '../shared/provider.native';
import { controlSize, hitSlop } from '../shared/theme.native';
import { kindOf, titleOf, type MenuProps } from './menu.props';

export function Menu({ label, items, about, person, look = person ? 'button' : 'icon', size = 'md', rightClick }: MenuProps) {
  const t = useTokens();
  const hug = useHug();
  const [open, setOpen] = useState(false);
  useOpenWhenHeld(rightClick ? () => setOpen(true) : undefined);
  const moved = useMoved(person?.name);
  const side = controlSize(t, size);
  const text = look === 'button';
  const name = about ? `${label}, ${about}` : label;
  const kind = kindOf(items, person);
  const a11y = { accessibilityRole: 'button', accessibilityLabel: person ? `${name}, ${person.name}` : name, accessibilityState: { expanded: open }, hitSlop: hitSlop(t, side), onPress: () => setOpen(true) } as const;
  return (
    <>
      {person ? (
        <Press {...a11y} style={[{ flexDirection: 'row', alignItems: 'center', gap: t.space.related, flexShrink: 1, minHeight: side, borderRadius: t.radius.button }, text && { paddingHorizontal: t.space.related, paddingVertical: t.space.tight, backgroundColor: open ? t.color.sunken : 'transparent' }, hug]}>
          <Avatar size={text ? 'sm' : 'md'} name={person.name} kind={kind} {...(person.src ? { src: person.src } : {})} />
          {text ? <View style={{ flexShrink: 1, overflow: 'hidden' }}><Enter key={person.name} still={!moved}><NativeText numberOfLines={1} style={[t.text.strong, { color: t.color.ink }]}>{person.name}</NativeText></Enter></View> : null}
          {text ? <Glyph name="expand" color={t.color.inkMuted} /> : null}
        </Press>
      ) : (
        <Press
          {...a11y}
          style={[
            { minHeight: side, minWidth: side, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: t.space.related, borderRadius: size === 'lg' ? t.radius.buttonLg : t.radius.button, backgroundColor: text || open ? t.color.sunken : 'transparent' },
            text && { paddingHorizontal: size === 'lg' ? t.space.inset : t.space.group },
            hug,
          ]}
        >
          {text ? <NativeText style={[t.text.button, { color: t.color.ink }]}>{label}</NativeText> : null}
          <Glyph name={text ? 'expand' : 'more'} color={t.color.ink} />
        </Press>
      )}
      <MenuList title={titleOf(label, about)} items={items} person={person} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
