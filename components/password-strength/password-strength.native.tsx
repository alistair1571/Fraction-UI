import { Text as NativeText, View } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { Enter, useMoved, useSay } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { Spinner } from '../shared/spinner.native';
import type { PasswordStrengthProps } from './password-strength.props';
import { useNeeds, type Need } from './use-needs';

function Line({ need }: { need: Need }) {
  const t = useTokens();
  const moved = useMoved(need.met);
  const state = need.wrong ? 'wrong' : need.met ? 'met' : need.busy ? 'busy' : 'open';
  const dot = t.space.related;
  const color = need.wrong ? t.color.negative : need.met ? t.color.ink : t.color.inkMuted;
  return (
    <View accessible accessibilityLabel={`${need.label}${need.met ? ', done' : need.wrong ? '' : ', not yet'}`} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.related }}>
      <View style={{ width: t.size.iconSm * t.fontScale, alignItems: 'center' }}>
        <Enter key={state} as="pop" still={!moved && !need.wrong}>
          {need.wrong ? <Glyph name="error" size="sm" color={color} /> : need.met ? <Glyph name="check" size="sm" color={t.color.positive} /> : need.busy ? <Spinner color={color} /> : <View style={{ width: dot, height: dot, borderRadius: dot, borderWidth: t.border.control, borderColor: t.color.inkMuted }} />}
        </Enter>
      </View>
      <NativeText style={[t.text.caption, { flexShrink: 1, color }]}>{need.label}</NativeText>
    </View>
  );
}

export function PasswordStrength(props: PasswordStrengthProps) {
  const t = useTokens();
  const { needs, said } = useNeeds(props);
  useSay(said);
  return <View accessibilityLabel="What the password needs" style={{ gap: t.space.tight, paddingTop: t.space.related }}>{needs.map((n, i) => <Line key={i} need={n} />)}</View>;
}
