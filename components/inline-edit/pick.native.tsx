import { useState } from 'react';
import { Pressable, Text as NativeText, View } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { Changing } from '../shared/letters.native';
import { Month } from '../shared/month.native';
import { ease, Enter, useSay } from '../shared/motion.native';
import { Options, Reason } from '../shared/options.native';
import { Popup } from '../shared/popup.native';
import { useTokens } from '../shared/provider.native';
import { Spinner } from '../shared/spinner.native';
import { Text } from '../text/text.native';
import { nameOf, type InlineEditProps } from './inline-edit.props';
import { usePicked } from './use-picked';

/** An answer that is chosen from a list or a calendar at the bottom of the screen. */
export function Pick(props: InlineEditProps) {
  const { label, kind = 'body', takes, options = [], disabled } = props;
  const t = useTokens();
  const it = usePicked(props);
  const [open, setOpen] = useState(false);
  useSay(it.error || it.said);
  const style = { ...t.text[kind], color: it.now && it.state !== 'saving' ? t.color.ink : t.color.inkMuted };
  const box = { paddingVertical: t.space.tight, paddingHorizontal: t.space.related, marginHorizontal: -t.space.related, borderRadius: t.radius.control } as const;
  const words = <Changing words={it.words} how="roll" any style={style}>{(more) => <NativeText {...(kind === 'body' ? {} : { accessibilityRole: 'header' as const })} {...more}>{it.words}</NativeText>}</Changing>;
  if (disabled) return <View style={box}>{words}</View>;
  const pick = (value: string, wait: number) => { setTimeout(() => setOpen(false), wait); ease(t); void it.pick(value); };
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${nameOf(label, 'Change')}, ${it.words || 'empty'}`}
        accessibilityState={{ busy: it.state === 'saving', expanded: open }}
        hitSlop={{ top: t.space.tight, bottom: t.space.tight }}
        disabled={it.state === 'saving'}
        onPress={() => { it.forget(); setOpen(true); }}
        style={({ pressed }) => ({ ...box, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: t.space.related, backgroundColor: pressed ? t.color.sunken : 'transparent' })}
      >
        {words}
        {it.state === 'saving' ? <Spinner color={t.color.inkMuted} /> : it.state === 'saved' ? <Enter as="pop"><Glyph name="check" size="sm" color={t.color.positive} /></Enter> : <Glyph name={takes === 'choice' ? 'expand' : 'calendar'} size="sm" color={t.color.inkMuted} />}
      </Pressable>
      {it.error ? <Reason>{it.error}</Reason> : null}
      <Popup label={label} visible={open} onClose={() => setOpen(false)}>
        <View style={{ paddingHorizontal: t.space.group, paddingTop: t.space.inset, paddingBottom: t.space.tight }}><Text kind="heading" level={2}>{label}</Text></View>
        {takes === 'choice'
          ? <Options items={options.map((o) => ({ ...o, on: o.value === it.now }))} onPick={(v) => pick(v, t.reducedMotion ? 0 : t.motion.effect.ms)} />
          : <View style={{ paddingHorizontal: t.space.group }}><Month value={it.now || null} locale="en-GB" onPick={(day) => pick(day, t.reducedMotion ? 0 : t.motion.effect.ms)} /></View>}
      </Popup>
    </View>
  );
}
