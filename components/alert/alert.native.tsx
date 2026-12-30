import { useEffect } from 'react';
import { AccessibilityInfo, Platform, View } from 'react-native';
import { Button } from '../button/button.native';
import { IconButton } from '../icon-button/icon-button.native';
import { Glyph } from '../icon/icon.native';
import { Answers, Layout, useTokens } from '../shared/provider.native';
import { toneColor } from '../shared/theme.native';
import { Text } from '../text/text.native';
import { alertIcons, type AlertProps } from './alert.props';

export function Alert({ title, tone = 'muted', detail, action, onClose, level = 2 }: AlertProps) {
  const t = useTokens();
  const line = { height: (t.text.section.lineHeight ?? t.size.iconLg) * t.fontScale, justifyContent: 'center' } as const;
  // Android announces the live region below by itself.
  useEffect(() => { if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibilityWithOptions([title, detail].filter(Boolean).join('. '), { queue: tone !== 'negative' }); }, [tone, title, detail]);
  return (
    <View
      accessibilityRole={tone === 'negative' ? 'alert' : undefined}
      accessibilityLiveRegion={tone === 'negative' ? 'assertive' : 'polite'}
      style={{ gap: t.space.related }}
    >
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: t.space.group, padding: t.space.inset, backgroundColor: t.color.surface, borderWidth: t.border.card, borderColor: t.color.line, borderRadius: t.radius.card, boxShadow: t.shadow.card }}>
      <View style={line}><Glyph name={alertIcons[tone]} size="lg" color={tone === 'muted' ? t.color.accent : toneColor(t, tone)} /></View>
      <View style={{ flex: 1, gap: t.space.group }}>
        <View style={{ gap: t.space.pair }}>
          <Text kind="section" level={level}>{title}</Text>
          {detail ? <Text kind="small" tone="muted">{detail}</Text> : null}
        </View>
      </View>
      {onClose ? <Layout.Provider value={{ row: true, stretch: false }}><View style={[line, { marginRight: -t.space.related }]}><IconButton icon="close" label="Close" size="sm" onPress={onClose} /></View></Layout.Provider> : null}
    </View>
      {action ? <Answers><Layout.Provider value={{ row: true, stretch: false }}><View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}><Button {...action} variant="primary" /></View></Layout.Provider></Answers> : null}
    </View>
  );
}
