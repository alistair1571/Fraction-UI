import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Text as NativeText, View } from 'react-native';
import { EmojiPicker } from '../emoji-picker/emoji-picker.native';
import { Glyph } from '../icon/icon.native';
import { animate, ease, Enter, Press, useMoved } from '../shared/motion.native';
import { Popup } from '../shared/popup.native';
import { useTap, useTokens } from '../shared/provider.native';
import { Roll } from '../shared/roll.native';
import { hitSlop } from '../shared/theme.native';
import { how, nameOf, six, useGiven, who, type Given, type ReactionsProps } from './reactions.props';

/** The six, and after them every emoji. It comes from the bottom of the screen. */
export function ReactPanel({ visible, onClose, onPick, quick = six, only = false }: { visible: boolean; onClose: () => void; onPick: (emoji: string) => void; quick?: string[]; only?: boolean }) {
  const t = useTokens();
  const [all, setAll] = useState(false);
  useEffect(() => { if (visible) setAll(false); }, [visible]);
  const pick = (e: string) => { onClose(); onPick(e); };
  return (
    <Popup label="React" visible={visible} onClose={onClose}>
      <View style={{ padding: t.space.group, paddingBottom: 0 }}>
        {all ? <EmojiPicker onPick={pick} /> : (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {quick.slice(0, 6).map((e, i) => <Enter key={e} as="pop" index={i}><Press by={1.2} accessibilityRole="button" accessibilityLabel={nameOf(e)} onPress={() => pick(e)} style={{ width: t.target, height: t.target, alignItems: 'center', justifyContent: 'center' }}><NativeText allowFontScaling={false} style={{ fontSize: t.size.iconLg * 1.25 }}>{e}</NativeText></Press></Enter>)}
            {only ? null : <Enter as="pop" index={6}><Press accessibilityRole="button" accessibilityLabel="More emoji" onPress={() => { ease(t); setAll(true); }} style={{ width: t.target, height: t.target, alignItems: 'center', justifyContent: 'center', borderRadius: t.target, backgroundColor: t.color.sunken }}><Glyph name="add" color={t.color.inkMuted} /></Press></Enter>}
          </View>
        )}
      </View>
    </Popup>
  );
}
function Pill({ g, still, onPress }: { g: Given; still: boolean; onPress: (() => void) | undefined }) {
  const t = useTokens();
  const size = useRef(new Animated.Value(1)).current;
  const was = useRef(g.mine);
  useEffect(() => {
    if (g.mine && !was.current && !t.reducedMotion) Animated.sequence([animate(size, 1.35, t, 'moveFast', { timed: true }), animate(size, 1, t, 'touch')]).start();
    was.current = g.mine;
  }, [g.mine, size, t]);
  const high = t.size.controlSm - t.space.pair;
  const color = g.mine ? t.color.ink : t.color.inkMuted;
  return (
    <Enter as="pop" still={still}>
      <Press disabled={!onPress} accessibilityRole={onPress ? 'button' : 'text'} accessibilityLabel={`${nameOf(g.emoji)}, ${how(g)}: ${who(g)}`} accessibilityState={onPress ? { selected: !!g.mine } : {}} hitSlop={{ top: hitSlop(t, high), bottom: hitSlop(t, high) }} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight, minHeight: high, paddingHorizontal: t.space.related, borderWidth: t.border.control, borderRadius: high / 2, borderColor: g.mine ? t.color.ink : t.color.controlLine }}>
        <Animated.View style={{ transform: [{ scale: size }] }}><NativeText style={t.text.caption}>{g.emoji}</NativeText></Animated.View>
        <Roll text={String(how(g))} value={how(g)} style={[g.mine ? t.text.micro : t.text.caption, { color }]} />
      </Press>
    </Enter>
  );
}
export function Reactions({ about, given, onReact, quick = six, only = false }: ReactionsProps) {
  const t = useTokens();
  const tap = useTap();
  const [shown, react] = useGiven(given, onReact);
  const [open, setOpen] = useState(false);
  const moved = useMoved(shown.map((g) => g.emoji).join());
  const give = (emoji: string) => { const on = shown.find((g) => g.emoji === emoji)?.mine; ease(t); tap(); react(emoji); AccessibilityInfo.announceForAccessibility(`${nameOf(emoji)} ${on ? 'taken back' : 'added'}`); };
  if (!onReact && !shown.length) return null;
  const side = t.size.controlSm;
  return (
    <View accessibilityLabel={`Reactions to ${about}`} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: t.space.tight }}>
      {shown.map((g) => <Pill key={g.emoji} g={g} still={!moved} onPress={onReact && (() => give(g.emoji))} />)}
      {onReact ? <Press accessibilityRole="button" accessibilityLabel={`Add a reaction to ${about}`} accessibilityState={{ expanded: open }} hitSlop={hitSlop(t, side)} onPress={() => setOpen(true)} style={{ width: side, height: side, alignItems: 'center', justifyContent: 'center', borderRadius: t.radius.button }}><Glyph name="react" color={t.color.inkMuted} /></Press> : null}
      {onReact ? <ReactPanel visible={open} onClose={() => setOpen(false)} quick={quick} only={only} onPick={(e) => { if (!shown.find((g) => g.emoji === e)?.mine) give(e); }} /> : null}
    </View>
  );
}
