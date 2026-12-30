import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Face } from '../avatar/avatar.native';
import { Button } from '../button/button.native';
import { Enter, ease, useMoved, useSay } from '../shared/motion.native';
import { Reason, Words } from '../shared/options.native';
import { Layout, usePick, useTokens } from '../shared/provider.native';
import { Spinner } from '../shared/spinner.native';
import type { AvatarUploadProps } from './avatar-upload.props';
import { smallest } from './crop';

/** The phone has its own screen for choosing and cropping a picture. */
export function AvatarUpload({ name, src, onSave, onRemove, kind = 'person', hint }: AvatarUploadProps) {
  const t = useTokens();
  const open = usePick();
  // What it will be, once the service agrees. null is no picture.
  const [next, setNext] = useState<{ src: string | null }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [said, setSaid] = useState('');
  const [seen, setSeen] = useState(src);
  if (src !== seen) { setSeen(src); setNext(undefined); }
  useSay(said);
  const shown = next ? next.src ?? undefined : src;
  const moved = useMoved(next?.src);
  const fail = (words: string) => { ease(t); setError(words); };
  const run = async (to: string | null, work: () => Promise<true | string>, done: string) => {
    if (error) { ease(t); setError(''); }
    setNext({ src: to });
    setBusy(true);
    let answer: true | string;
    try { answer = await work(); } catch { answer = 'That did not work. Try again'; }
    setBusy(false);
    if (answer === true) { setSaid(done); return; }
    setNext(undefined);
    fail(answer);
  };
  const what = kind === 'person' ? 'picture' : 'logo';
  const choose = async () => {
    let picked;
    try { [picked] = await open({ kind: 'picture', square: kind === 'person' }); } catch { fail('Your pictures could not be opened. Try again'); return; }
    if (!picked) return;
    const { width, height } = picked;
    if (width && height && (kind === 'person' ? Math.min : Math.max)(width, height) < smallest) { fail(`That ${what} is too small. Choose one at least ${smallest} wide`); return; }
    const picture = picked;
    await run(picture.uri ?? null, () => onSave(picture), 'Picture saved');
  };
  return (
    <View accessibilityLabel={`${what === 'logo' ? 'Logo' : 'Picture'} of ${name}`} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: t.space.block }}>
      <Enter key={next?.src ?? 'own'} as="pop" still={!moved}>
        <View style={{ opacity: busy ? 0.45 : 1 }}><Face name={name} kind={kind} size="lg" words={t.text.heading} side={(t.size.iconLg * 8) / 3} {...(shown ? { src: shown } : {})} /></View>
        {busy && <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}><Spinner color={t.color.ink} /></View>}
      </Enter>
      <View style={{ flexGrow: 1, flexShrink: 1, gap: t.space.related, minWidth: t.target * 4 }}>
        <Layout.Provider value={{ row: true, stretch: false }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space.related }}>
            <Button size="sm" variant="secondary" label={shown ? 'Change' : `Add a ${what}`} about={shown ? `${what} of ${name}` : name} disabled={busy} onPress={() => void choose()} />
            {shown && onRemove ? <Button size="sm" variant="quiet" label="Remove" about={`${what} of ${name}`} disabled={busy} onPress={() => void run(null, onRemove, `${what === 'logo' ? 'Logo' : 'Picture'} removed`)} /> : null}
          </View>
        </Layout.Provider>
        {hint ? <Words>{hint}</Words> : null}
        {error ? <Reason>{error}</Reason> : null}
      </View>
    </View>
  );
}
