import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Text as NativeText, View } from 'react-native';
import { Button } from '../button/button.native';
import { CopyButton } from '../copy-button/copy-button.native';
import { Link } from '../link/link.native';
import { Enter, useMoved } from '../shared/motion.native';
import { Layout, useGo, useTokens } from '../shared/provider.native';
import { back, useAgain, words, type ErrorPageProps } from './error-page.props';

/** How often it tries by itself without a connection, in milliseconds. */
const every = 5000;

export function ErrorPage(props: ErrorPageProps) {
  const { kind, other, reference } = props;
  const t = useTokens();
  const go = useGo();
  const usual = words[kind];
  const title = props.title ?? usual.title;
  const action = props.action ?? usual.action;
  const narrow = t.width < t.breakpoints.medium;
  const { failed, online, press, connected } = useAgain(props, () => go('/'));
  const moved = useMoved(online);
  useEffect(() => { AccessibilityInfo.announceForAccessibility(title); }, [title]);
  useEffect(() => { if (online) AccessibilityInfo.announceForAccessibility(back.title); }, [online]);
  // React Native cannot tell when the connection returns, so it tries quietly.
  const attempt = useRef(props.action?.onPress);
  useEffect(() => { attempt.current = props.action?.onPress; });
  useEffect(() => {
    if (kind !== 'offline' || online) return;
    const timer = setInterval(() => { void attempt.current?.().then((worked) => { if (worked === true) connected.current(); }, () => {}); }, every);
    return () => clearInterval(timer);
  }, [kind, online, connected]);
  return (
    <View style={{ gap: t.space.block, paddingVertical: t.space.section }}>
      <View style={{ gap: t.space.related }}>
        <Enter key={String(online)} still={!moved}><NativeText accessibilityRole="header" style={[t.text.title, { color: t.color.ink }]}>{online ? back.title : title}</NativeText></Enter>
        <NativeText style={[t.text.lead, { maxWidth: 10 * t.size.row, color: t.color.inkMuted }]}>{props.detail ?? usual.detail}</NativeText>
      </View>
      <View style={{ gap: t.space.related, alignItems: narrow ? 'stretch' : 'flex-start' }}>
        <Button label={action.label} size={narrow ? 'lg' : 'md'} fullWidth={narrow} loading={online} {...(action.href !== undefined ? { href: action.href } : { onPress: press, ...(kind === 'closed' ? { doneLabel: 'Asked' } : {}) })} />
        {failed ? <Enter key={failed}><NativeText accessibilityLiveRegion="polite" style={[t.text.caption, { color: t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{failed}</NativeText></Enter> : null}
        {other ? <Link href={other.href} standalone>{other.label}</Link> : null}
      </View>
      {reference ? <Layout.Provider value={{ row: true, stretch: false }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.pair }}><NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>{`Reference ${reference}`}</NativeText><CopyButton value={reference} about="the reference" look="icon" size="sm" /></View></Layout.Provider> : null}
    </View>
  );
}
