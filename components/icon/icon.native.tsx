import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';
import Svg, { Circle, Line, Path, Polyline, Rect, type SvgProps } from 'react-native-svg';
import { useFollow } from '../shared/motion.native';
import { useTokens } from '../shared/provider.native';
import { toneColor } from '../shared/theme.native';
import { turnOf } from '../shared/turn-lines';
import { useTween } from '../shared/tween';
import type { IconProps } from './icon.props';
import { icons, type IconName, type IconNode } from './icons';

const tags = { path: Path, circle: Circle, rect: Rect, line: Line, polyline: Polyline };
type Drawn = Omit<IconProps, 'tone'> & { color: string; /** It changes because it was pressed, so it bounces. */ pressed?: boolean };
const hidden = { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

const shapes = (name: IconName) => (icons[name] as readonly IconNode[]).map(([tag, attrs], i) => {
  const Shape = tags[tag] as typeof Path;
  return <Shape key={i} {...attrs} />;
});
const Pen = ({ side, color, children, ...rest }: { side: number; color: string } & SvgProps) => <Svg width={side} height={side} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" {...rest}>{children}</Svg>;

/** For use inside other components, which pass their own colour. */
export function Glyph({ name, size = 'md', color, label, pressed }: Drawn) {
  const t = useTokens();
  const side = t.size[size === 'sm' ? 'iconSm' : size === 'md' ? 'iconMd' : 'iconLg'] * t.fontScale;
  // While it turns into another, both are drawn. Before and after there is only the one.
  const [now, setNow] = useState<{ name: IconName; was?: IconName }>({ name });
  if (now.name !== name) setNow({ name, was: now.name });
  const how = t.reducedMotion ? 'effect' : pressed ? 'touch' : 'moveFast';
  const ms = t.motion[how].ms;
  useEffect(() => {
    if (!now.was) return;
    const timer = setTimeout(() => setNow({ name: now.name }), ms + 60);
    return () => clearTimeout(timer);
  }, [now, ms]);
  const said = label ? { accessible: true, accessibilityRole: 'image', accessibilityLabel: label } as const : hidden;
  if (now.was && now.name === name) return <View {...said} style={{ width: side, height: side }}><Turning key={`${now.was} ${name}`} from={now.was} to={name} how={how} side={side} color={color} /></View>;
  return <Pen side={side} color={color} {...said}>{shapes(name)}</Pen>;
}

type Turn = { from: IconName; to: IconName; how: 'effect' | 'touch' | 'moveFast'; side: number; color: string };
function Turning(props: Turn) {
  const draw = props.how === 'effect' ? undefined : turnOf(props.from, props.to);
  return draw ? <Lines {...props} draw={draw} /> : <Swapped {...props} />;
}
/** The lines that both icons have move to their new places. */
function Lines({ how, side, color, draw }: Turn & { draw: (part: number) => string[] }) {
  const t = useTokens();
  const [to, setTo] = useState(0);
  useEffect(() => setTo(1), []);
  const [at = 1] = useTween([to], () => t.motion[how]);
  return <Pen side={side} color={color}>{draw(at).map((d, i) => <Path key={i} d={d} />)}</Pen>;
}
/** The old one shrinks as it fades, and the new one grows in its place. */
function Swapped({ from, to, how, side, color }: Turn) {
  const out = useFollow(0, 'effectFast', { from: 1 });
  const come = useFollow(1, how, { from: 0 });
  const one = (name: IconName, at: Animated.Value) => (
    <Animated.View style={{ position: 'absolute', opacity: at.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }), transform: how === 'effect' ? [] : [{ scale: at.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] }}><Pen side={side} color={color}>{shapes(name)}</Pen></Animated.View>
  );
  return <>{one(from, out)}{one(to, come)}</>;
}

export function Icon({ tone = 'default', ...rest }: IconProps) {
  return <Glyph color={toneColor(useTokens(), tone)} {...rest} />;
}
