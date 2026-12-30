import { useState } from 'react';
import { ActivityIndicator, Text as NativeText, View } from 'react-native';
import { Button } from '../button/button.native';
import { Glyph } from '../icon/icon.native';
import type { IconName } from '../icon/icons';
import { Menu } from '../menu/menu.native';
import { Press } from './motion.native';
import { Layout, useTokens } from './provider.native';
import { Roll } from './roll.native';
import { controlSize, hitSlop } from './theme.native';
import type { Size } from './types';

export interface Act { label: string; icon?: IconName; tone?: 'negative'; onPress: () => unknown }

/** How many are chosen. The figure rolls, and what is beside it does not move. */
export function Chosen({ count, before, words, said }: { count: number; before?: string; words: string; said: string }) {
  const t = useTokens();
  const style = [t.text.strong, { color: t.color.ink }];
  return <View accessible accessibilityLiveRegion="polite" accessibilityLabel={said} style={{ flexDirection: 'row', gap: t.space.pair, flexShrink: 1 }}>{before ? <NativeText style={style}>{before}</NativeText> : null}<Roll text={String(count)} value={count} style={style} /><NativeText numberOfLines={1} style={[style, { flexShrink: 1 }]}>{words}</NativeText></View>;
}

/** What can be done to them. While one works the others wait. More than three go in a menu. bare is only the icon, with the words read aloud. */
export function Acts({ actions, size = 'sm', bare = false, onBusy }: { actions: Act[]; size?: Size; bare?: boolean; onBusy?: (busy: boolean) => void }) {
  const t = useTokens();
  const [busy, setBusy] = useState<string>();
  const run = (a: Act) => {
    const got = a.onPress();
    if (!(got instanceof Promise)) return undefined;
    setBusy(a.label);
    onBusy?.(true);
    return got.then(() => {}).finally(() => { setBusy(undefined); onBusy?.(false); });
  };
  const few = actions.length > 3 ? actions.slice(0, 2) : actions;
  const more = actions.slice(few.length);
  const side = controlSize(t, size);
  return (
    <Layout.Provider value={{ row: true, stretch: false }}>
      <View style={{ flexDirection: 'row', flexWrap: bare ? 'nowrap' : 'wrap', gap: t.space.tight }}>
        {few.map((a) => {
          const waits = busy !== undefined && busy !== a.label;
          const color = waits ? t.color.inkMuted : a.tone ? t.color.negative : t.color.ink;
          return bare && a.icon ? (
            <Press key={a.label} accessibilityRole="button" accessibilityLabel={a.label} accessibilityState={{ disabled: waits, busy: busy === a.label }} disabled={busy !== undefined} hitSlop={hitSlop(t, side)} onPress={() => { void run(a); }} style={{ width: side, height: side, alignItems: 'center', justifyContent: 'center', borderRadius: t.radius.button }}>
              {busy === a.label ? <ActivityIndicator size="small" color={color} /> : <Glyph name={a.icon} color={color} />}
            </Press>
          ) : <Button key={a.label} size={size} variant={a.tone ? 'danger' : 'secondary'} label={a.label} {...(a.icon ? { icon: a.icon } : {})} disabled={waits} onPress={() => run(a)} />;
        })}
        {more.length ? <Menu label="More" size={size} items={more.map((a) => ({ label: a.label, ...(a.icon ? { icon: a.icon } : {}), ...(a.tone ? { tone: a.tone } : {}), disabled: busy !== undefined, onPress: () => { void run(a); } }))} /> : null}
      </View>
    </Layout.Provider>
  );
}
