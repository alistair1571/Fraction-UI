import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text as NativeText, View } from 'react-native';
import { CopyButton } from '../copy-button/copy-button.native';
import { mono } from '../shared/mono.native';
import { ease } from '../shared/motion.native';
import { Layout, useTokens } from '../shared/provider.native';
import { hitSlop } from '../shared/theme.native';
import { Tile, type Rect } from '../shared/tile.native';
import { about, choose, linesIn, most, nameOf, useVersion, type CodeBlockProps } from './code-block.props';
import { paint } from './paint';

export function CodeBlock({ code, language = 'tsx', title, lines, numbers }: CodeBlockProps) {
  const t = useTokens();
  const wanted = useVersion();
  const [parts, setParts] = useState<Record<string, Rect>>({});
  const [all, setAll] = useState(false);
  const [wide, setWide] = useState(0);
  const list = typeof code === 'string' ? undefined : code;
  const at = Math.max(0, list?.findIndex((x) => x.label === wanted) ?? 0);
  const text = linesIn(typeof code === 'string' ? code : code[at]?.code ?? '');
  const painted = useMemo(() => paint(text, language), [text, language]);
  const long = painted.length > most;
  const shown = long && !all ? painted.slice(0, most) : painted;
  const word = [t.text.small, mono, { color: t.color.ink }];
  const head = title !== undefined || !!list;
  const copy = <CopyButton look="icon" size="sm" value={text} about={about(title, language)} />;
  const side = t.size.controlSm;
  return (
    <Layout.Provider value={{ row: true, stretch: false }}>
      <View style={{ overflow: 'hidden', borderRadius: t.radius.card, backgroundColor: t.color.sunken }}>
        {head ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.group, minHeight: t.target, paddingLeft: t.space.inset, paddingRight: t.space.tight, borderBottomWidth: t.border.divider, borderColor: t.color.line }}>
            {title !== undefined ? <NativeText style={[t.text.button, { flexShrink: 1, color: t.color.ink }]}>{title}</NativeText> : null}
            {list ? (
              <View accessibilityRole="tablist" style={{ flexDirection: 'row', marginLeft: -t.space.related }}>
                <Tile at={parts[list[at]?.label ?? '']} style={{ borderRadius: t.radius.button, backgroundColor: t.color.surface }} />
                {list.map((x, i) => (
                  <Pressable key={x.label} accessibilityRole="tab" accessibilityLabel={x.label} accessibilityState={{ selected: i === at }} hitSlop={{ top: hitSlop(t, side), bottom: hitSlop(t, side) }} onLayout={(e) => { const { layout } = e.nativeEvent; setParts((was) => ({ ...was, [x.label]: layout })); }} onPress={() => { ease(t); choose(x.label); }} style={{ minHeight: side, justifyContent: 'center', paddingHorizontal: t.space.group }}>
                    <NativeText style={[t.text.button, { color: i === at ? t.color.ink : t.color.inkMuted }]}>{x.label}</NativeText>
                  </Pressable>
                ))}
              </View>
            ) : null}
            <View style={{ flex: 1, alignItems: 'flex-end' }}>{copy}</View>
          </View>
        ) : null}
        <View onLayout={(e) => setWide(e.nativeEvent.layout.width)}>
          <ScrollView horizontal accessibilityLabel={nameOf(title, language)} contentContainerStyle={{ minWidth: wide || '100%', paddingVertical: t.space.group }}>
            <View style={{ flexGrow: 1 }}>
              {shown.map((line, i) => {
                const on = !lines?.length || lines.includes(i + 1);
                const picked = !!lines?.length && on;
                return (
                  <View key={i} style={{ flexDirection: 'row', gap: t.space.related, paddingLeft: t.space.inset - (picked ? t.border.focus : 0), paddingRight: t.space.inset + (head ? 0 : side), borderLeftWidth: picked ? t.border.focus : 0, borderColor: t.color.ink, backgroundColor: picked ? t.color.surface : 'transparent' }}>
                    {numbers ? <NativeText accessible={false} importantForAccessibility="no" style={[word, { color: t.color.inkMuted }]}>{String(i + 1).padStart(String(painted.length).length)}</NativeText> : null}
                    {language === 'shell' && line.length && line[0]!.kind !== 'quiet' ? <NativeText accessible={false} importantForAccessibility="no" style={[word, { color: t.color.inkMuted }]}>$</NativeText> : null}
                    <NativeText selectable style={[word, on ? null : { color: t.color.inkMuted }]}>{line.length ? line.map((b, k) => (b.kind ? <NativeText key={k} style={b.kind === 'strong' ? { fontWeight: '600' } : { color: t.color.inkMuted }}>{b.text}</NativeText> : b.text)) : ' '}</NativeText>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </View>
        {head ? null : <View style={{ position: 'absolute', top: t.space.tight, right: t.space.tight, borderRadius: t.radius.button, backgroundColor: t.color.sunken }}>{copy}</View>}
        {long && !all ? <Pressable accessibilityRole="button" onPress={() => { ease(t); setAll(true); }} style={({ pressed }) => ({ minHeight: t.target, justifyContent: 'center', paddingHorizontal: t.space.inset, borderTopWidth: t.border.divider, borderColor: t.color.line, opacity: pressed ? 0.6 : 1 })}><NativeText style={[t.text.button, { color: t.color.ink }]}>Show all {painted.length} lines</NativeText></Pressable> : null}
      </View>
    </Layout.Provider>
  );
}
