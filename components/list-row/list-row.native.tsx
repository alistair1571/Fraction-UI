import { Children, Fragment, useContext, type ReactElement } from 'react';
import { Pressable, Text as NativeText, View } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { Held, useHold } from '../shared/held.native';
import { Layout, useGo, useTokens } from '../shared/provider.native';
import { toneColor } from '../shared/theme.native';
import type { ListProps, ListRowProps } from './list-row.props';
import { Swipe, useActions } from './swipe.native';

export function List({ children, label, dividers = true }: ListProps) {
  const t = useTokens();
  const { edge } = useContext(Layout);
  return (
    <View accessibilityRole="list" accessibilityLabel={label} style={edge === 'padded' ? { marginHorizontal: -t.space.inset } : undefined}>
      {Children.toArray(children).map((row, i) => (
        <Fragment key={i}>
          {dividers && i > 0 && <View style={{ height: t.border.divider, backgroundColor: t.color.line }} />}
          {row}
        </Fragment>
      ))}
    </View>
  );
}

export function ListRow({ title, detail, detailTone = 'muted', value, valueDetail, valueTone = 'muted', leading, trailing, href, onPress, disabled, actions }: ListRowProps) {
  const t = useTokens();
  const go = useGo();
  const { edge } = useContext(Layout);
  const { slot, handlers } = useHold();
  const [asActions, act] = useActions(disabled ? undefined : actions);
  // With very large text the value goes under the title.
  const under = t.fontScale > 1.5;
  const ink = disabled ? t.color.inkMuted : t.color.ink;
  const digits = { fontVariant: ['tabular-nums' as const] };
  const side = under ? 'left' : 'right';
  const content = (
    <Layout.Provider value={{ row: true, stretch: false }}>
      {leading}
      <View style={{ flex: 1, flexDirection: under ? 'column' : 'row', alignItems: under ? 'flex-start' : 'center', justifyContent: 'space-between', columnGap: t.space.group, rowGap: t.space.pair }}>
        {/* Next to a control of its own, the text is still read in one go. */}
        <View accessible={!!trailing && !onPress && href === undefined} style={{ flexShrink: 1, gap: t.space.pair }}>
          <NativeText style={[t.text.strong, { color: ink }]}>{title}</NativeText>
          {detail ? <NativeText style={[t.text.caption, digits, { color: toneColor(t, detailTone) }]}>{detail}</NativeText> : null}
        </View>
        {trailing ?? (value || valueDetail ? (
          <View style={{ gap: t.space.pair, flexShrink: 0, maxWidth: under ? '100%' : '60%' }}>
            {value ? <NativeText style={[t.text.strong, digits, { color: ink, textAlign: side }]}>{value}</NativeText> : null}
            {valueDetail ? <NativeText style={[t.text.caption, digits, { color: toneColor(t, valueTone), textAlign: side }]}>{valueDetail}</NativeText> : null}
          </View>
        ) : null)}
      </View>
      {href !== undefined && <Glyph name="forward" size="sm" color={t.color.inkMuted} />}
    </Layout.Provider>
  );
  const layout = { minHeight: Math.max(t.size.row, t.target), flexDirection: 'row', alignItems: 'center', gap: t.space.group, paddingVertical: t.space.related, paddingHorizontal: edge === 'bare' ? 0 : t.space.inset } as const;
  const swipe = (row: ReactElement) => (actions?.length && !disabled ? <Swipe actions={actions} act={act}>{row}</Swipe> : row);
  if (href === undefined && !onPress) return swipe(<View {...handlers} {...asActions} style={layout} accessible={!trailing}><Held.Provider value={slot}>{content}</Held.Provider></View>);
  return swipe(
    <Pressable
      {...asActions}
      accessibilityRole={href !== undefined ? 'link' : 'button'}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={() => (href !== undefined ? go(href) : onPress?.())}
      style={({ pressed }) => [layout, pressed && { backgroundColor: t.color.sunken }]}
    >
      {content}
    </Pressable>,
  );
}
