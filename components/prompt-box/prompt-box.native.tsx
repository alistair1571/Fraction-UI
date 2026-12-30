import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Animated, Image, Pressable, Text as NativeText, TextInput, View } from 'react-native';
import { IconButton } from '../icon-button/icon-button.native';
import { Glyph } from '../icon/icon.native';
import { Fold } from '../shared/fold.native';
import { useMentions } from '../shared/mentions.native';
import { MenuList } from '../shared/menu-list.native';
import { ease, Enter, Press, useFollow, useSay } from '../shared/motion.native';
import { Layout, usePick, useTokens } from '../shared/provider.native';
import { hitSlop } from '../shared/theme.native';
import { back, going, left, type PromptBoxProps } from './prompt-box.props';

function Bar({ part, label }: { part: number; label: string }) {
  const t = useTokens();
  const at = useFollow(part, 'effectSlow', { layout: true });
  const seen = useFollow(part >= 1 ? 0 : 1, 'effectSlow', { layout: true });
  return <Animated.View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(part * 100) }} style={{ position: 'absolute', left: 0, bottom: 0, height: t.border.focus, backgroundColor: t.color.ink, opacity: seen, width: at.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'], extrapolate: 'clamp' }) }} />;
}
/** The arrow leaves upwards as the square comes in, inside the same button. */
function Send({ stop, ready, onPress }: { stop: boolean; ready: boolean; onPress: () => void }) {
  const t = useTokens();
  const side = t.size.controlMd;
  const at = useFollow(stop ? 1 : 0, 'moveFast');
  const on = stop || ready;
  const color = on ? t.color.onAction : t.color.inkMuted;
  const y = (from: number, to: number) => (t.reducedMotion ? [] : [{ translateY: at.interpolate({ inputRange: [0, 1], outputRange: [from, to] }) }]);
  return (
    <Press by={t.motion.pressScale - 0.05} accessibilityRole="button" accessibilityLabel={stop ? 'Stop' : 'Send'} accessibilityState={{ disabled: !on }} disabled={!on} hitSlop={hitSlop(t, side)} onPress={onPress} style={{ width: side, height: side, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginLeft: 'auto', borderRadius: t.radius.button, backgroundColor: on ? t.color.action : t.color.sunken }}>
      <Animated.View style={{ opacity: at.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }), transform: y(0, -side) }}><Glyph name="send" color={color} /></Animated.View>
      <Animated.View style={{ position: 'absolute', width: t.space.group - t.space.pair, height: t.space.group - t.space.pair, borderRadius: t.space.pair, backgroundColor: color, opacity: at, transform: y(side, 0) }} />
    </Press>
  );
}
export function PromptBox({ label, value, onChange, onSend, placeholder, answering = false, onStop, files = [], onFiles, onRemoveFile, accept, choice, mentions, starters, limit, note, disabled }: PromptBoxProps) {
  const t = useTokens();
  const pick = usePick();
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  const now = useRef({ value, onChange, onSend });
  now.current = { value, onChange, onSend };
  const [focused, setFocused] = useState(false);
  const [queued, setQueued] = useState(false);
  const [open, setOpen] = useState(false);
  const off = disabled !== undefined;
  const people = useMentions({ value, people: off ? undefined : mentions, onChange });
  const many = useRef(files.length);
  if (many.current !== files.length) { many.current = files.length; ease(t); }
  const count = left(value.length, limit);
  const long = limit !== undefined && value.length > limit;
  const busy = going(files);
  const ready = (!!value.trim() || files.some((f) => !f.error)) && !long && !off;
  const send = () => {
    if (!ready || answering) return;
    if (busy) { setQueued(true); return; }
    const sent = value;
    let result: void | Promise<boolean | void>;
    const failed = () => { const x = now.current; x.onChange(back(sent, x.value)); };
    try { result = onSend(); } catch (e) { failed(); throw e; }
    onChange('');
    Promise.resolve(result).then((ok) => { if (ok === false) failed(); }, failed);
  };
  const latest = useRef(send);
  latest.current = send;
  // It was asked to go, and the files have now arrived.
  useEffect(() => { if (queued && !busy) { setQueued(false); latest.current(); } }, [queued, busy]);
  useSay(answering ? 'An answer is coming. Press Stop to end it' : queued ? 'It goes as soon as the files are ready' : long ? count ?? '' : '');
  const add = () => { void pick({ kind: 'files', several: true, ...(accept ? { accept } : {}) }).then((list) => { if (list.length) onFiles?.(list); }); };
  const first = !value && !answering && !off && !!starters?.length;
  const width = focused ? t.border.focus : t.border.control;
  const on = choice?.options.find((o) => o.value === choice.value);
  const { lineHeight, ...body } = t.text.body;
  const line = (lineHeight ?? 24) * t.fontScale;
  return (
    <View>
      {starters ? <Fold open={first}><View style={{ gap: t.space.related, paddingBottom: t.space.group }}>{starters.slice(0, 3).map((s, i) => <Enter key={s} index={i}><Press accessibilityRole="button" onPress={() => { onChange(s); field.current?.focus(); }} style={{ alignSelf: 'flex-start', minHeight: t.target, justifyContent: 'center', paddingVertical: t.space.tight, paddingHorizontal: t.space.group, borderWidth: t.border.control, borderColor: t.color.controlLine, borderRadius: t.radius.control, backgroundColor: t.color.surface }}><NativeText style={[t.text.small, { color: t.color.ink }]}>{s}</NativeText></Press></Enter>)}</View></Fold> : null}
      <Pressable accessible={false} disabled={off} onPress={() => field.current?.focus()} style={{ gap: t.space.tight, padding: t.space.tight - width + t.border.control, borderWidth: width, borderColor: focused ? t.color.focus : long ? t.color.negative : t.color.controlLine, borderRadius: t.radius.card, backgroundColor: off ? t.color.sunken : t.color.surface }}>
        {files.length ? (
          <View accessibilityLabel="Files" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space.tight }}>
            {files.map((f) => (
              <View key={f.id} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.related, maxWidth: '100%', minHeight: t.target, paddingLeft: t.space.related, overflow: 'hidden', borderWidth: t.border.control, borderColor: t.color.line, borderRadius: t.radius.button }}>
                {f.src ? <Image source={{ uri: f.src }} style={{ width: t.size.iconLg, height: t.size.iconLg, borderRadius: t.radius.tag }} /> : <Glyph name={f.error ? 'error' : 'file'} color={f.error ? t.color.negative : t.color.inkMuted} />}
                <View style={{ flexShrink: 1 }}><NativeText numberOfLines={1} style={[t.text.caption, { color: t.color.ink }]}>{f.name}</NativeText>{f.error ? <NativeText style={[t.text.caption, { color: t.color.negative }]}>{f.error}</NativeText> : null}</View>
                {onRemoveFile ? <Layout.Provider value={{ row: true, stretch: false }}><IconButton icon="close" size="sm" label={`Remove ${f.name}`} onPress={() => onRemoveFile(f.id)} /></Layout.Provider> : null}
                {f.progress !== undefined && !f.error ? <Bar part={f.progress} label={`Sending ${f.name}`} /> : null}
              </View>
            ))}
          </View>
        ) : null}
        <TextInput
          ref={field}
          multiline
          value={value}
          onChangeText={(x) => onChange(people.typed(x))}
          {...people.field}
          editable={!off}
          accessibilityLabel={label}
          accessibilityHint={[count, note].filter(Boolean).join('. ') || undefined}
          accessibilityState={{ disabled: off }}
          placeholder={disabled ?? placeholder}
          placeholderTextColor={t.color.inkMuted}
          selectionColor={t.color.focus}
          cursorColor={t.color.focus}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); people.close(); }}
          style={[body, { lineHeight, minHeight: line + 2 * t.space.tight, maxHeight: 8 * line + 2 * t.space.tight, paddingVertical: t.space.tight, paddingHorizontal: t.space.related, color: off ? t.color.inkMuted : t.color.ink, textAlignVertical: 'top' }]}
        />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.pair }}>
          <Layout.Provider value={{ row: true, stretch: false }}>
            {onFiles ? <IconButton icon="attach" label="Add a file" disabled={off} onPress={add} /> : null}
            {choice ? <Press accessibilityRole="button" accessibilityLabel={`${choice.label}, ${on?.label ?? ''}`} accessibilityState={{ expanded: open, disabled: off }} disabled={off} hitSlop={hitSlop(t, t.size.controlMd)} onPress={() => setOpen(true)} style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1, gap: t.space.pair, minHeight: t.size.controlMd, paddingHorizontal: t.space.related, borderRadius: t.radius.button }}><NativeText numberOfLines={1} style={[t.text.button, { color: t.color.inkMuted, flexShrink: 1 }]}>{on?.label}</NativeText><Glyph name="expand" size="sm" color={t.color.inkMuted} /></Press> : null}
          </Layout.Provider>
          {count ? <NativeText style={[t.text.caption, { marginLeft: 'auto', paddingHorizontal: t.space.related, color: long ? t.color.negative : t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{count}</NativeText> : null}
          <Send stop={answering} ready={ready} onPress={() => { if (answering) onStop?.(); else send(); }} />
        </View>
      </Pressable>
      {people.list}
      {queued || note ? <NativeText style={[t.text.caption, { color: t.color.inkMuted, padding: t.space.related, paddingBottom: 0 }]}>{queued ? 'It goes as soon as the files are ready' : note}</NativeText> : null}
      {choice ? <MenuList title={choice.label} open={open} onClose={() => setOpen(false)} items={choice.options.map((o) => ({ label: o.label, ...(o.detail ? { detail: o.detail } : {}), chosen: o.value === choice.value, onPress: () => choice.onChange(o.value) }))} /> : null}
    </View>
  );
}
