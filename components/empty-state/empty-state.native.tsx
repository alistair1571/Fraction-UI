import { useContext, useEffect } from 'react';
import { AccessibilityInfo, Platform, Text as NativeText, View } from 'react-native';
import { Button } from '../button/button.native';
import { CopyButton } from '../copy-button/copy-button.native';
import { Glyph } from '../icon/icon.native';
import { Enter, useMoved } from '../shared/motion.native';
import { Layout, useTokens } from '../shared/provider.native';
import { Text } from '../text/text.native';
import { useTries, words, type EmptyStateProps } from './empty-state.props';

export function EmptyState(props: EmptyStateProps) {
  const { title, detail, action, main = true, level = 2, kind = 'empty' } = props;
  const t = useTokens();
  const { edge } = useContext(Layout);
  const it = useTries(props);
  const moved = useMoved(title);
  // Android announces the live region below by itself.
  useEffect(() => { if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(title); }, [title]);
  useEffect(() => { if (Platform.OS === 'ios' && it.still) AccessibilityInfo.announceForAccessibility(it.still); }, [it.still]);
  const face = { label: action?.label ?? '', variant: main ? 'primary' : 'secondary' } as const;
  return (
    <View style={[{ gap: t.space.block }, edge === 'flush' && { padding: t.space.inset }]}>
      <Enter key={title} still={!moved}>
        <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: t.space.related }}>
          {kind === 'closed' ? <View style={{ height: (t.text.heading.lineHeight ?? 0) * t.fontScale, justifyContent: 'center' }}><Glyph name="lock" color={t.color.inkMuted} /></View> : null}
          <View style={{ flexShrink: 1, gap: t.space.pair }}>
            <Text kind="heading" level={level}>{title}</Text>
            {detail ? <Text kind="small" tone="muted">{detail}</Text> : null}
            {it.still ? <Enter><Text kind="small">{it.still}</Text></Enter> : null}
          </View>
        </View>
      </Enter>
      {action ? <Layout.Provider value={{ row: false, stretch: true }}>{action.href !== undefined ? <Button {...face} href={action.href} /> : <Button {...face} onPress={it.onPress!} {...(kind === 'closed' ? { doneLabel: words.asked } : {})} />}</Layout.Provider> : null}
      {it.reference ? (
        <Enter>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.tight }}>
            <NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>Reference <NativeText selectable style={{ color: t.color.ink }}>{it.reference}</NativeText></NativeText>
            <Layout.Provider value={{ row: true, stretch: false }}><CopyButton look="icon" size="sm" value={it.reference} about="the reference" /></Layout.Provider>
          </View>
        </Enter>
      ) : null}
    </View>
  );
}
