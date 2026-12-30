import { useState } from 'react';
import { Animated, Image, Text as NativeText, View } from 'react-native';
import { Press, useFollow } from '../shared/motion.native';
import { useGo, useTokens } from '../shared/provider.native';
import { Skeleton } from '../skeleton/skeleton.native';
import { factsOf, type ArticleCardProps } from './article-card.props';

/** Its place is kept, and it fades in once it is there. */
function Picture({ src, small }: { src?: string; small?: boolean }) {
  const t = useTokens();
  const [done, setDone] = useState(false);
  const seen = useFollow(done ? 1 : 0, 'effect');
  return <View style={[{ aspectRatio: 1.5, overflow: 'hidden', borderRadius: small ? t.radius.button : t.radius.card, backgroundColor: t.color.sunken }, small ? { width: t.size.iconLg * 4 } : {}]}>{src ? <Animated.View style={{ flex: 1, opacity: seen }}><Image source={{ uri: src }} resizeMode="cover" onLoad={() => setDone(true)} style={{ width: '100%', height: '100%' }} /></Animated.View> : null}</View>;
}

export function ArticleCard({ title, href, date, about, intro, picture, minutes, line = false, first = false, read = false, loading = false, opens = true }: ArticleCardProps) {
  const t = useTokens();
  const go = useGo();
  if (loading) return <View style={{ gap: t.space.group, ...(line ? { paddingVertical: t.space.group } : {}) }}>{line ? null : <Picture />}<Skeleton label="Loading" shape="text" count={2} /></View>;
  const facts = factsOf({ ...(about ? { about } : {}), ...(date ? { date } : {}), ...(minutes ? { minutes } : {}) });
  const words = (
    <View style={[{ gap: t.space.pair }, line && { flex: 1 }]}>
      {facts ? <NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>{facts}</NativeText> : null}
      <NativeText style={[first ? t.text.title : t.text.heading, { color: read ? t.color.inkMuted : t.color.ink }]}>{title}</NativeText>
      {intro && first ? <NativeText style={[t.text.body, { color: t.color.inkMuted, marginTop: t.space.related }]}>{intro}</NativeText> : null}
    </View>
  );
  return (
    <Press accessibilityRole="link" accessibilityLabel={[title, read ? 'read' : '', facts, first ? intro : ''].filter(Boolean).join('. ')} onPress={() => (opens ? go(href, { title, ...(picture ? { picture: picture.src } : {}) }) : go(href))} style={line ? { flexDirection: 'row', alignItems: 'center', gap: t.space.inset, minHeight: t.target, paddingVertical: t.space.group } : { gap: t.space.group }}>
      {line ? <>{words}{picture ? <Picture src={picture.src} small /> : null}</> : <>{picture ? <Picture src={picture.src} /> : null}{words}</>}
    </Press>
  );
}
