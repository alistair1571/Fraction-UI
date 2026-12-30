import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text as NativeText, View } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { Fold } from '../shared/fold.native';
import { useFollow } from '../shared/motion.native';
import { useGo, useTokens } from '../shared/provider.native';
import { daysLeft, ending, used, type AnnouncementBarProps } from './announcement-bar.props';

function Used({ part }: { part: number }) {
  const t = useTokens();
  const width = useFollow(part, 'moveSlow', { layout: true }).interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return <Animated.View style={{ position: 'absolute', left: 0, bottom: 0, width, height: t.border.focus, backgroundColor: t.color.action }} />;
}

export function AnnouncementBar({ text, action, tone = 'muted', trial, onClose }: AnnouncementBarProps) {
  const t = useTokens();
  const go = useGo();
  // It stays closed until the message changes.
  const [closed, setClosed] = useState<string>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const last = ending(trial);
  const warn = tone === 'caution' || last;
  const close = () => { setClosed(text); timer.current = setTimeout(() => onClose?.(), t.reducedMotion ? 0 : t.motion.moveFast.ms); };
  const press = action && (() => (action.href !== undefined ? go(action.href) : action.onPress?.()));
  return (
    <Fold open={closed !== text}>
      <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.related, minHeight: t.target, paddingVertical: t.space.related, paddingLeft: t.space.inset, paddingRight: onClose && !last ? t.space.related : t.space.inset, backgroundColor: t.color.sunken }}>
        {warn ? <Glyph name="warning" color={t.color.caution} /> : null}
        <NativeText style={[t.text.small, { flex: 1, color: t.color.ink }]}>
          {trial ? <NativeText style={t.text.strong}>{`${daysLeft(trial)} `}</NativeText> : null}
          {text}
          {action ? <>{' '}<NativeText accessibilityRole={action.href !== undefined ? 'link' : 'button'} onPress={press} style={[t.text.strong, { textDecorationLine: 'underline' }]}>{action.label}</NativeText></> : null}
        </NativeText>
        {onClose && !last ? <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close} style={({ pressed }) => ({ width: t.size.controlLg, minHeight: t.size.controlSm, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.5 : 1 })}><Glyph name="close" color={t.color.inkMuted} /></Pressable> : null}
        {trial ? <Used part={used(trial)} /> : null}
      </View>
    </Fold>
  );
}
