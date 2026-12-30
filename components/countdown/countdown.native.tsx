import { Animated, Text as NativeText, View } from 'react-native';
import { Button } from '../button/button.native';
import { Fold } from '../shared/fold.native';
import { useFollow, useSay } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { Roll } from '../shared/roll.native';
import { dateOf, partsOf, shortOf, spokenLeft, useLeft, type CountdownProps } from './countdown.props';

function Part({ value, name, on, left }: { value: string; name: string; on: boolean; left: number | undefined }) {
  const t = useTokens();
  const at = useFollow(on ? 1 : 0, 'effect');
  const style = [t.width < t.breakpoints.medium ? t.text.figure : t.text.figureLg, { color: t.color.ink }];
  return <Animated.View style={{ opacity: at, ...(on ? {} : { position: 'absolute' }) }}>{left === undefined ? <NativeText style={style}>–</NativeText> : <Roll text={value} value={-left} style={style} />}<NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>{name}</NativeText></Animated.View>;
}

export function Countdown({ to, label, over, look = 'large', now, onOver, onMore, locale = 'en-GB' }: CountdownProps) {
  const t = useTokens();
  const { left, said } = useLeft({ to, ...(onOver ? { onOver } : {}), ...(now ? { now } : {}) });
  const date = dateOf(to, locale);
  const done = left === 0;
  useSay(said === 'over' ? over : said && `${label} in ${said}`);
  const more = onMore ? <Fold open={left !== undefined && left > 0 && left <= 120}><View style={{ paddingTop: t.space.group, alignItems: 'flex-start' }}><Button label="More time" size="sm" variant="secondary" onPress={onMore} /></View></Fold> : null;
  const words = done ? over : `${label}, ${date}${left === undefined ? '' : `, ${spokenLeft(left)} left`}`;
  if (look === 'line') {
    const strong = [t.text.strong, { color: t.color.ink, fontVariant: ['tabular-nums' as const] }];
    return (
      <View>
        <View accessible accessibilityRole="timer" accessibilityLabel={words} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space.pair }}>
          {done ? <NativeText style={[t.text.small, { color: t.color.ink }]}>{over}</NativeText> : <><NativeText style={[t.text.small, { color: t.color.inkMuted }]}>{left === undefined ? label : `${label} for`}</NativeText>{left === undefined ? <NativeText style={strong}>{date}</NativeText> : <Roll text={shortOf(left)} value={-left} style={strong} />}</>}
        </View>
        {more}
      </View>
    );
  }
  return (
    <View>
      <View accessible accessibilityRole="timer" accessibilityLabel={words}>
        <Fold open={!done}>
          <NativeText style={[t.text.small, { color: t.color.inkMuted }]}>{label}</NativeText>
          <View style={{ flexDirection: 'row', gap: t.space.inset, paddingVertical: t.space.related }}>{partsOf(left ?? 0).map((p) => <Part key={p.unit} value={p.value} name={p.name} on={left === undefined ? p.unit === 'days' || p.unit === 'hours' : p.on} left={left} />)}</View>
        </Fold>
        <Fold open={done}><NativeText style={[t.text.figure, { color: t.color.ink }]}>{over}</NativeText></Fold>
        <NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>{date}</NativeText>
      </View>
      {more}
    </View>
  );
}
