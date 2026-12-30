import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, AppState, Text as NativeText, View } from 'react-native';
import { Button } from '../button/button.native';
import type { Story } from './clock';
import { useFollow, useSay } from './motion.native';
import { useTokens } from './provider.native';

export function Play({ story, label }: { story: Story; label: string }) {
  return <Button size="sm" variant="secondary" icon={story.playing ? 'pause' : 'play'} label={story.playing ? 'Pause' : 'Play'} about={label} onPress={story.press} />;
}
/** It stops when the app is put away. */
export function useAway(story: Story | undefined) {
  const now = useRef(story);
  now.current = story;
  useEffect(() => { const ear = AppState.addEventListener('change', (s) => { if (s !== 'active' && now.current?.playing) now.current.stop(); }); return () => ear?.remove(); }, []);
}

/** The frame around every picture that explains something: its name, what stands beside it, and Play. */
export function Frame({ label, beside, story, plays = !!story, children }: { label: string; beside?: ReactNode; story?: Story; plays?: boolean; children: ReactNode }) {
  const t = useTokens();
  useAway(story);
  return (
    <View style={{ gap: t.space.group, padding: t.width < t.breakpoints.medium ? t.space.group : t.space.inset, borderWidth: t.border.card, borderColor: t.color.line, borderRadius: t.radius.card, backgroundColor: t.color.surface }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.group, minHeight: t.size.controlSm }}>
        <NativeText accessibilityRole="header" style={[t.text.strong, { flex: 1, color: t.color.ink }]}>{label}</NativeText>
        {beside}
        {story && plays ? <Play story={story} label={label} /> : null}
      </View>
      {children}
    </View>
  );
}
function Sentence({ on, children }: { on: boolean; children: string }) {
  const t = useTokens();
  const seen = useFollow(on ? 1 : 0, on ? 'effect' : 'effectFast', { delay: on ? 100 : 0 });
  return <Animated.View accessibilityElementsHidden={!on} importantForAccessibility={on ? 'auto' : 'no-hide-descendants'} aria-hidden={!on} style={{ width: '100%', marginRight: '-100%', opacity: seen }}><NativeText style={[t.text.small, { color: t.color.inkMuted }]}>{children}</NativeText></Animated.View>;
}
/** One sentence of several. All of them have their room from the start, so nothing under them moves as they change. */
export function Said({ texts, at }: { texts: string[]; at: number }) {
  useSay(texts[at] ?? '');
  return <View style={{ flexDirection: 'row', alignItems: 'flex-start', overflow: 'hidden' }}>{texts.map((x, i) => <Sentence key={i} on={i === at}>{x}</Sentence>)}</View>;
}
