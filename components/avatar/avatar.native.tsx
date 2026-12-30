import { useState } from 'react';
import { Image, StyleSheet, Text as NativeText, View, type TextStyle } from 'react-native';
import { useTokens } from '../shared/provider.native';
import type { AvatarProps } from './avatar.props';
import { initials } from './initials';

export function Avatar(props: AvatarProps) {
  const t = useTokens();
  // Parts of the large icon, so it grows with the text beside it: 24, 32 and 40.
  return <Face {...props} side={t.size.iconLg * { sm: 1, md: 4 / 3, lg: 5 / 3 }[props.size ?? 'md'] * t.fontScale} />;
}

/** The same at any size, for use inside other components. */
export function Face({ name, src, kind = 'person', size = 'md', announce, side, words }: AvatarProps & { side: number; words?: TextStyle }) {
  const t = useTokens();
  // Remembers which address loaded or failed, so a new picture starts again from the initials.
  const [loaded, setLoaded] = useState<string>();
  const [failed, setFailed] = useState<string>();
  const done = !!src && loaded === src;
  return (
    <View
      {...(announce ? { accessible: true, accessibilityRole: 'image', accessibilityLabel: name } : { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' })}
      style={{ width: side, height: side, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: t.border.card, borderColor: t.color.line, borderRadius: kind === 'person' ? side / 2 : size === 'sm' ? t.radius.tag : t.radius.button, backgroundColor: done ? t.color.surface : t.color.sunken }}
    >
      {!done && <NativeText style={[words ?? (size === 'lg' ? t.text.strong : t.text.micro), { color: t.color.ink }]}>{initials(name, kind, size)}</NativeText>}
      {src && failed !== src ? <Image source={{ uri: src }} resizeMode={kind === 'person' ? 'cover' : 'contain'} onLoad={() => setLoaded(src)} onError={() => setFailed(src)} style={[StyleSheet.absoluteFill, { opacity: done ? 1 : 0 }]} /> : null}
    </View>
  );
}
