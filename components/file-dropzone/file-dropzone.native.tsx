import { useEffect, useRef, useState } from 'react';
import { Animated, Image, Linking, Pressable, Text as NativeText, View } from 'react-native';
import { Button } from '../button/button.native';
import { IconButton } from '../icon-button/icon-button.native';
import { Glyph } from '../icon/icon.native';
import { Lightbox } from '../lightbox/lightbox.native';
import { Enter, ease, useFollow, useMoved, useSay, useShake } from '../shared/motion.native';
import { Reason, Words } from '../shared/options.native';
import { Layout, usePick, useTokens } from '../shared/provider.native';
import type { FileDropzoneProps } from './file-dropzone.props';
import { allowedText, endOf, isPicture, news, sizeOf, sort, stateOf, type Row } from './files';

/** A small sheet with its ending, or its own picture. The true colours rise from the bottom as it is sent. */
function Leaf({ file, done }: { file: Row; done: Animated.Value }) {
  const t = useTokens();
  const side = t.target;
  const box = { width: side, height: side, borderRadius: t.radius.control, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: t.color.sunken } as const;
  if (!file.src) return <View accessible={false} style={box}><NativeText style={[t.text.micro, { color: t.color.inkMuted }]}>{endOf(file.name)}</NativeText></View>;
  const picture = { position: 'absolute', left: 0, bottom: 0, width: side, height: side } as const;
  return (
    <View style={box}>
      <Image accessible={false} source={{ uri: file.src }} style={[picture, { opacity: 0.3 }]} />
      {file.error ? null : <Animated.View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, overflow: 'hidden', height: done.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }}><Image accessible={false} source={{ uri: file.src }} style={picture} /></Animated.View>}
    </View>
  );
}

function File({ file, still, onRemove, onRetry, onOpen }: { file: Row; still: boolean; onRemove: () => void; onRetry?: (() => void) | undefined; onOpen: () => void }) {
  const t = useTokens();
  const state = stateOf(file);
  // It was seen going, so the tick may arrive.
  const went = useRef(false);
  if (state !== 'done') went.current = true;
  const done = useFollow(state === 'done' ? 100 : (file.progress ?? 0) * 100, 'move', { layout: true });
  const opens = state === 'done' && !!file.href;
  const line = useFollow(state === 'going' ? 1 : 0, 'move', { layout: true });
  return (
    <Enter still={still}>
      <Pressable
        accessible={opens} disabled={!opens} onPress={onOpen}
        {...(opens ? { accessibilityRole: isPicture(file) ? 'button' : 'link', accessibilityLabel: `Open ${file.name}`, accessibilityActions: [{ name: 'remove', label: 'Remove' }], onAccessibilityAction: onRemove } : {})}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: t.space.group, minHeight: t.size.row, paddingVertical: t.space.related, opacity: pressed ? 0.6 : 1 })}
      >
        <Leaf file={file} done={done} />
        <View style={{ flex: 1, gap: t.space.pair }} {...(state === 'going' ? { accessible: true, accessibilityRole: 'progressbar', accessibilityLabel: `Sending ${file.name}`, accessibilityValue: { min: 0, max: 100, now: Math.round(file.progress! * 100) } } : {})}>
          <NativeText numberOfLines={1} ellipsizeMode="middle" style={[t.text.strong, { color: t.color.ink }]}>{file.name}</NativeText>
          {state === 'failed' ? <Words tone="negative">{file.error}</Words> : <NativeText style={[t.text.caption, { color: t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{[file.size !== undefined && sizeOf(file.size), state === 'going' && `${Math.round(file.progress! * 100)}%`].filter(Boolean).join(', ')}</NativeText>}
          <Animated.View style={{ height: t.space.pair, borderRadius: t.space.pair, overflow: 'hidden', backgroundColor: t.color.line, opacity: line }}>
            <Animated.View style={{ height: t.space.pair, backgroundColor: t.color.ink, width: done.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }} />
          </Animated.View>
        </View>
        {state === 'done' ? <Enter key="done" as="pop" still={!went.current}><Glyph name="check" color={t.color.positive} /></Enter> : state === 'failed' ? <Glyph name="error" color={t.color.negative} /> : null}
        <Layout.Provider value={{ row: true, stretch: false }}>
          {state === 'failed' && onRetry ? <Button size="sm" variant="secondary" label="Try again" about={file.name} onPress={onRetry} /> : null}
          <IconButton size="sm" icon="close" label={`${state === 'going' ? 'Stop' : 'Remove'} ${file.name}`} onPress={() => { ease(t); onRemove(); }} />
        </Layout.Provider>
      </Pressable>
    </Enter>
  );
}

/** There is nothing to drag on a phone, so it is a button and what is allowed. */
export function FileDropzone({ label, files, onAdd, onRemove, onRetry, accept, maxMb = 10, several = true, hint, error, disabled }: FileDropzoneProps) {
  const t = useTokens();
  const open = usePick();
  const last = useRef(files);
  const [bad, setBad] = useState<string[]>([]);
  const [said, setSaid] = useState('');
  const [x, shake] = useShake();
  const moved = useMoved(files.length);
  useEffect(() => { const words = news(last.current, files); last.current = files; if (words) setSaid(words); }, [files]);
  useSay(said);
  const choose = async () => {
    let picked;
    try { picked = await open({ kind: 'files', accept, several }); } catch { ease(t); setBad(['Your files could not be opened. Try again']); return; }
    const { good, bad } = sort(picked, accept, maxMb, several);
    ease(t);
    setBad(bad);
    if (good.length) onAdd(good); else if (bad.length) shake();
  };
  // The pictures open over the page, and people can swipe from one to the next.
  const [large, setLarge] = useState<string | null>(null);
  const [looks, setLooks] = useState<{ id: string; src: string; alt: string; width: number; height: number; large: string }[]>([]);
  const show = async (file: Row) => {
    if (!isPicture(file)) { void Linking.openURL(file.href!).catch(() => {}); return; }
    const sizes = await Promise.all(files.filter((f) => stateOf(f) === 'done' && f.href && isPicture(f)).map((f) => Image.getSize(f.src!).catch(() => ({ width: 4, height: 3 })).then((size) => ({ id: f.id, src: f.src!, alt: f.name, large: f.href!, ...size }))));
    setLooks(sizes);
    setLarge(file.id);
  };
  const held = !several && files.length > 0;
  return (
    <View style={{ gap: t.space.related }}>
      <View style={{ gap: t.space.tight }}>
        <NativeText style={[t.text.strong, { color: t.color.ink }]}>{label}</NativeText>
        {hint ? <Words>{hint}</Words> : null}
      </View>
      <Animated.View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: t.space.group, rowGap: t.space.related, transform: [{ translateX: x }] }}>
        <Layout.Provider value={{ row: true, stretch: false }}><Button label={held ? 'Replace' : several ? 'Choose files' : 'Choose a file'} about={label} variant="secondary" {...(disabled ? { disabled } : {})} onPress={choose} /></Layout.Provider>
        <Words>{allowedText(accept, maxMb)}</Words>
      </Animated.View>
      {bad.map((b) => <Reason key={b}>{b}</Reason>)}
      {error ? <Reason>{error}</Reason> : null}
      {files.length ? <View>{files.map((f, i) => <View key={f.id} style={i ? { borderTopWidth: t.border.divider, borderTopColor: t.color.line } : {}}><File file={f} still={!moved} onRemove={() => onRemove(f.id)} onRetry={onRetry && (() => onRetry(f.id))} onOpen={() => void show(f)} /></View>)}</View> : null}
      {looks.length ? <Lightbox pictures={looks} open={large} onOpen={setLarge} /> : null}
    </View>
  );
}
