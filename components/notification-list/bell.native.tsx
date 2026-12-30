import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, ScrollView, useWindowDimensions, View } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { Press, useFollow, useSay } from '../shared/motion.native';
import { Popup, useAfter } from '../shared/popup.native';
import { Boxed, useTokens } from '../shared/provider.native';
import { Roll } from '../shared/roll.native';
import { controlSize, hitSlop } from '../shared/theme.native';
import { bellName, nine, rest, turns } from './notification-list.props';

/** The bell, and the list as a page that comes up over the app. */
export function Bell({ count, children }: { count: number; children: (close: (then?: () => void) => void) => ReactNode }) {
  const t = useTokens();
  const { height } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState('');
  const [after, flush] = useAfter();
  const side = controlSize(t, 'md');
  const swing = useRef(new Animated.Value(0)).current;
  const here = useFollow(count ? 1 : 0, 'touch');
  const shown = useRef(count);
  if (count) shown.current = count;
  const had = useRef(count);
  const swung = useRef(0);
  useEffect(() => {
    const more = count > had.current;
    had.current = count;
    if (!more) return;
    setSaid(bellName(count));
    if (t.reducedMotion || Date.now() - swung.current < rest) return;
    swung.current = Date.now();
    Animated.sequence(turns.slice(1).map((toValue) => Animated.timing(swing, { toValue, duration: t.motion.step * 3, useNativeDriver: true }))).start();
  }, [count, swing, t.reducedMotion, t.motion]);
  useSay(said);
  const close = (then?: () => void) => { setOpen(false); if (then) after(then); };
  return (
    <>
      <Press accessibilityRole="button" accessibilityLabel={`Notifications, ${bellName(count)}`} accessibilityState={{ expanded: open }} hitSlop={hitSlop(t, side)} onPress={() => setOpen(true)} style={{ width: side, height: side, alignItems: 'center', justifyContent: 'center', borderRadius: t.radius.button }}>
        <View>
          <Animated.View style={{ transform: [{ rotate: swing.interpolate({ inputRange: [-90, 90], outputRange: ['-90deg', '90deg'] }) }] }}><Glyph name="notifications" color={t.color.ink} /></Animated.View>
          <Animated.View style={{ position: 'absolute', bottom: '40%', left: '50%', minWidth: t.size.iconMd * t.fontScale, alignItems: 'center', paddingHorizontal: t.space.pair * 2, borderRadius: t.size.iconMd, backgroundColor: t.color.action, boxShadow: `0 0 0 ${t.border.focus}px ${t.color.surface}`, transform: [{ scale: here }] }}>
            {shown.current > 0 ? <Roll text={nine(shown.current)} value={shown.current} style={[t.text.micro, { color: t.color.onAction }]} /> : null}
          </Animated.View>
        </View>
      </Press>
      <Popup label="Notifications" visible={open} onClose={() => close()} onGone={flush}>
        <ScrollView style={{ height }} contentContainerStyle={{ paddingTop: t.space.related }}><Boxed.Provider value>{children(close)}</Boxed.Provider></ScrollView>
      </Popup>
    </>
  );
}
