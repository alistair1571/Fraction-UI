import { useRef, useState, type ReactNode } from 'react';
import { Animated, Pressable, Text as NativeText, View } from 'react-native';
import { Avatar } from '../avatar/avatar.native';
import { ease, Enter, Press, useFollow } from '../shared/motion.native';
import { Popup, useAfter } from '../shared/popup.native';
import { useHug, useTokens } from '../shared/provider.native';
import { hitSlop } from '../shared/theme.native';
import { crowd, useHere, type AvatarGroupProps, type Here } from './avatar-group.props';

export function AvatarGroup({ live, ...props }: AvatarGroupProps) { return live ? <Now {...props} /> : <Group {...props} />; }

function Fading({ away, children }: { away: boolean; children: ReactNode }) {
  const opacity = useFollow(away ? 0.35 : 1, 'effectSlow');
  return <Animated.View style={{ opacity }}>{children}</Animated.View>;
}
/** A face with a ring in the colour of its person. */
function Ringed({ person: p, size }: { person: Here; size: 'sm' | 'md' }) {
  const t = useTokens();
  return <View style={{ borderRadius: t.size.row, padding: t.border.focus, margin: -t.border.focus, backgroundColor: t.color[`data${p.hue}`] }}><Avatar name={p.name} size={size} {...(p.src ? { src: p.src } : {})} /></View>;
}
/** The people here now, in their colours. Pressing them lists everyone. */
function Now({ people, max, size = 'sm' }: AvatarGroupProps) {
  const t = useTokens();
  const hug = useHug();
  const all = useHere(people);
  const [open, setOpen] = useState(false);
  const [after, flush] = useAfter();
  const { shown, more, words } = crowd({ people: all, ...(max ? { max } : {}) });
  const who = all.map((x) => x.name).join();
  const was = useRef(who);
  const start = useRef(new Set(all.map((x) => x.name))).current;
  if (was.current !== who) { was.current = who; ease(t); }
  if (!all.length) return null;
  const side = t.size.iconLg * (size === 'md' ? 4 / 3 : 1) * t.fontScale;
  const ring = `0 0 0 ${2 * t.border.focus}px ${t.color.surface}`;
  return (
    <>
      <Press accessibilityRole="button" accessibilityLabel={`Here now: ${words}`} accessibilityState={{ expanded: open }} hitSlop={hitSlop(t, side)} onPress={() => setOpen(true)} style={[{ flexDirection: 'row', flexShrink: 0, alignItems: 'center' }, hug]}>
        {(shown as Here[]).map((p, i) => <View key={p.name} style={{ marginLeft: i ? -t.space.pair : 0, borderRadius: side, boxShadow: ring }}><Enter as="pop" still={start.has(p.name)}><Fading away={!!p.until}><Ringed person={p} size={size} /></Fading></Enter></View>)}
        {more > 0 ? <View style={{ marginLeft: -t.space.pair, minWidth: side, height: side, alignItems: 'center', justifyContent: 'center', paddingHorizontal: t.space.pair, borderRadius: side / 2, borderWidth: t.border.card, borderColor: t.color.line, backgroundColor: t.color.sunken, boxShadow: ring }}><NativeText style={[t.text.micro, { color: t.color.ink }]}>+{more}</NativeText></View> : null}
      </Press>
      <Popup label="Here now" visible={open} onClose={() => setOpen(false)} onGone={flush}>
        <NativeText accessibilityRole="header" style={[t.text.strong, { color: t.color.ink, padding: t.space.group, paddingBottom: t.space.tight }]}>Here now</NativeText>
        {all.map((p) => (
          <Pressable key={p.name} accessibilityRole={p.onPress ? 'button' : 'text'} accessibilityLabel={[p.name, p.doing].filter(Boolean).join(', ')} disabled={!p.onPress || !!p.until} onPress={() => { setOpen(false); after(p.onPress!); }} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: t.space.group, minHeight: Math.max(t.size.row, t.target), paddingVertical: t.space.related, paddingHorizontal: t.space.group, backgroundColor: pressed ? t.color.sunken : 'transparent' })}>
            <Ringed person={p} size="md" />
            <View style={{ flex: 1, gap: t.space.pair }}>
              <NativeText style={[t.text.strong, { color: t.color.ink }]}>{p.name}</NativeText>
              {p.doing ? <NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>{p.until ? 'Just left' : p.doing}</NativeText> : null}
            </View>
          </Pressable>
        ))}
      </Popup>
    </>
  );
}
function Group(props: AvatarGroupProps) {
  const t = useTokens();
  const hug = useHug();
  const { size = 'sm' } = props;
  const { shown, more, words } = crowd(props);
  if (!shown.length) return null;
  const side = t.size.iconLg * (size === 'md' ? 4 / 3 : 1) * t.fontScale;
  // The ring is the colour of the page behind, so each face stays a whole circle.
  const place = (i: number) => ({ marginLeft: i ? -2 * t.space.pair : 0, borderRadius: side / 2, boxShadow: `0 0 0 ${t.border.focus}px ${t.color.surface}` });
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={words} style={[{ flexDirection: 'row', flexShrink: 0 }, hug]}>
      {shown.map((p, i) => <View key={i} style={place(i)}><Avatar name={p.name} size={size} {...(p.src ? { src: p.src } : {})} /></View>)}
      {more > 0 ? (
        <View style={[place(shown.length), { minWidth: side, height: side, alignItems: 'center', justifyContent: 'center', paddingHorizontal: t.space.pair, borderWidth: t.border.card, borderColor: t.color.line, backgroundColor: t.color.sunken }]}>
          <NativeText style={[t.text.micro, { color: t.color.ink, fontVariant: ['tabular-nums'] }]}>+{more}</NativeText>
        </View>
      ) : null}
    </View>
  );
}
