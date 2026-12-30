import { useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, View } from 'react-native';
import { Button } from '../button/button.native';
import { IconButton } from '../icon-button/icon-button.native';
import { Acts, Chosen } from '../shared/chosen.native';
import { Fold } from '../shared/fold.native';
import { useFollow } from '../shared/motion.native';
import { Above, Layout, useTokens } from '../shared/provider.native';
import { Scroller } from '../shared/scroller.native';
import { saidOf, wordsOf, type Says, type SelectionBarProps } from './selection-bar.props';

export function SelectionBar(props: SelectionBarProps) { return <Floating {...props} />; }

export function Floating(props: SelectionBarProps & Says) {
  const { count, within } = props;
  const t = useTokens();
  const scroller = useContext(Scroller);
  const offset = useContext(Above)?.offset ?? 0;
  const some = count > 0;
  // What it said stays while it leaves.
  const last = useRef(props);
  if (some) last.current = props;
  const [here, setHere] = useState(some);
  if (some && !here) setHere(true);
  useEffect(() => { if (some) return; const timer = setTimeout(() => setHere(false), t.motion.leave.ms + 100); return () => clearTimeout(timer); }, [some, t.motion]);
  const was = useRef(some);
  useEffect(() => { if (was.current && !some) AccessibilityInfo.announceForAccessibility('Nothing chosen'); was.current = some; }, [some]);
  const bar = here ? <Bar {...last.current} up={some} /> : null;
  // In a ScrollArea that fills the screen it stands under what scrolls, so the last row can always be reached.
  const foot = !within && scroller;
  useEffect(() => { if (foot && here) foot.setFoot(<View style={{ overflow: 'hidden' }}>{bar}</View>); });
  useEffect(() => { if (!foot || !here) return; return () => foot.setFoot(null); }, [foot, here]);
  if (foot) return null;
  if (within) return <Fold open={some}>{here ? bar : <View />}</Fold>;
  return bar && <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: offset || t.space.group, alignItems: 'center' }}>{bar}</View>;
}

function Bar({ count, actions, onClear, noun, total, onAll, says, up }: SelectionBarProps & Says & { up: boolean }) {
  const t = useTokens();
  const [busy, setBusy] = useState(false);
  const at = useFollow(up ? 1 : 0, t.reducedMotion ? 'effect' : up ? 'enter' : 'leave', { from: 0 });
  const all = !says && total !== undefined && count >= total;
  const said = says ? `${count} ${says}` : saidOf({ count, ...(noun ? { noun } : {}), ...(total === undefined ? {} : { total }) });
  const away = 2 * t.size.controlLg;
  return (
    <Animated.View
      accessibilityRole="toolbar" accessibilityLabel={said} onAccessibilityEscape={onClear} pointerEvents={up ? 'auto' : 'none'}
      style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: t.space.tight, margin: t.space.group, paddingVertical: t.space.pair, paddingHorizontal: t.space.tight, borderWidth: t.border.card, borderColor: t.color.line, borderRadius: t.radius.card, backgroundColor: t.color.surface, boxShadow: t.shadow.overlay, opacity: t.reducedMotion ? at : 1, transform: t.reducedMotion ? [] : [{ translateY: at.interpolate({ inputRange: [0, 1], outputRange: [away, 0] }) }] }}
    >
      <Layout.Provider value={{ row: true, stretch: false }}>
        <IconButton icon="close" label="Clear the choice" disabled={busy} onPress={onClear} />
        <Chosen count={count} words={says ?? wordsOf(count, noun)} said={said} {...(all ? { before: 'All' } : {})} />
        {onAll && total !== undefined && !all ? <Button size="sm" variant="quiet" label={`All ${total}`} disabled={busy} onPress={onAll} /> : null}
        <View style={{ flex: 1 }} />
        <Acts actions={actions} size="md" bare={t.width < t.breakpoints.medium} onBusy={setBusy} />
      </Layout.Provider>
    </Animated.View>
  );
}
