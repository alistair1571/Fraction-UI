import { Text as NativeText, View } from 'react-native';
import { Button } from '../button/button.native';
import { ease, useMoved, useSay } from '../shared/motion.native';
import { Layout, useTokens } from '../shared/provider.native';
import { Roll } from '../shared/roll.native';
import { pagesOf, rangeOf, useTurn, type PaginationProps } from './pagination.props';

export function Pagination({ page, total, noun, onChange, perPage = 25, look = 'pages' }: PaginationProps) {
  const t = useTokens();
  const { shown, busy, go } = useTurn(page, onChange);
  const last = pagesOf(total, perPage);
  const [first, end] = rangeOf(shown, total, perPage);
  const more = look === 'more';
  const now = Math.min(total, page * perPage);
  const moved = useMoved(page);
  useSay(moved ? (more ? `${now} of ${total} ${noun}` : `Page ${page}. ${first} to ${end} of ${total} ${noun}`) : '');
  const muted = [t.text.small, { color: t.color.inkMuted }];
  if (last === 1) return <NativeText style={muted}>{`${total} ${noun}`}</NativeText>;
  if (more) {
    const next = Math.min(perPage, total - now);
    return (
      <View style={{ alignItems: 'center', gap: t.space.related }}>
        {next > 0 ? <Layout.Provider value={{ row: true, stretch: false }}><Button label={`Show ${next} more`} variant="secondary" size="lg" loading={busy} onPress={() => { ease(t); go(page + 1); }} /></Layout.Provider> : null}
        <NativeText style={muted}>{next > 0 ? `${now} of ${total} ${noun}` : `${total} ${noun}`}</NativeText>
      </View>
    );
  }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.space.group }}>
      <Layout.Provider value={{ row: true, stretch: false }}>
        <Button label="Previous" variant="secondary" size="lg" disabled={shown <= 1} onPress={() => { void go(shown - 1); }} />
        <View accessible accessibilityLabel={`Page ${shown} of ${last}`} style={{ flexDirection: 'row', opacity: busy ? 0.6 : 1 }}>
          <NativeText style={[t.text.small, { color: t.color.ink }]}>{'Page '}</NativeText>
          <Roll text={String(shown)} value={shown} style={[t.text.small, { color: t.color.ink }]} />
          <NativeText style={[t.text.small, { color: t.color.ink, fontVariant: ['tabular-nums'] }]}>{` of ${last}`}</NativeText>
        </View>
        <Button label="Next" variant="secondary" size="lg" disabled={shown >= last} onPress={() => { void go(shown + 1); }} />
      </Layout.Provider>
    </View>
  );
}
