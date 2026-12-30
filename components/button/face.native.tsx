import { useContext, useEffect, type ComponentRef, type ReactNode, type Ref } from 'react';
import { AccessibilityInfo, ActivityIndicator, StyleSheet, Text as NativeText, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { Grouped } from '../shared/grouped';
import { NextWords } from '../shared/letters.native';
import { Press } from '../shared/motion.native';
import { Raised, Solid, corners, useGo, useHug, useTokens } from '../shared/provider.native';
import { Swap } from '../shared/swap.native';
import { controlSize, hitSlop } from '../shared/theme.native';
import { Burst } from './burst.native';
import type { ButtonProps } from './button.props';

export type FaceProps = Pick<ButtonProps, 'label' | 'about' | 'href' | 'variant' | 'size' | 'icon' | 'loading' | 'doneLabel' | 'celebrate' | 'disabled' | 'fullWidth'> & {
  busy?: boolean;
  worked?: boolean;
  press?: () => void;
  /** What a Button that asks first adds to it. */
  more?: Omit<PressableProps, 'style' | 'children'>;
  /** Drawn behind the words, such as a colour that fills it. It is given the words, to draw them again. */
  over?: (words: (color: string) => ReactNode) => ReactNode;
  fill?: string;
  style?: StyleProp<ViewStyle>;
  box?: Ref<ComponentRef<typeof View>>;
};

/** How a Button looks. Button and the ones that ask first both draw it. */
export function Face({ label, about, href, variant: look = 'primary', size: own = 'md', icon, loading: waiting, doneLabel, celebrate, disabled, fullWidth, busy, worked, press, more, over, fill, style, box }: FaceProps) {
  const t = useTokens();
  const go = useGo();
  const hug = useHug();
  const group = useContext(Grouped);
  const variant = group?.variant ?? look;
  const size = group?.size ?? own;
  const loading = waiting || busy;
  const done = worked && !!doneLabel;
  useEffect(() => { if (done) AccessibilityInfo.announceForAccessibility(doneLabel); }, [done, doneLabel]);
  const height = controlSize(t, size);
  const around = useContext(Solid);
  const solid = variant === 'danger' ? around : null;
  const band = useContext(Raised);
  const raised = variant === 'secondary' && !disabled ? band : null;
  const color = disabled ? t.color.inkMuted : { primary: t.color.onAction, secondary: t.color.ink, quiet: t.color.ink, danger: solid ? solid.words : t.color.negative }[variant];
  const backgroundColor = fill ?? (variant === 'quiet' ? 'transparent' : disabled ? t.color.sunken : variant === 'primary' ? t.color.action : solid ? solid.fill : raised ? raised.fill : t.color.soft);
  const progress = <ActivityIndicator size="small" color={color} />;
  const words = <NextWords label={label} style={{ ...t.text.button, color, textAlign: 'center', flexShrink: 1, opacity: loading && !icon ? 0 : 1 }} />;
  const again = (other: string) => <>{icon ? <Glyph name={icon} color={other} /> : null}<NativeText numberOfLines={1} style={[t.text.button, { color: other, textAlign: 'center' }]}>{label}</NativeText></>;
  return (
    <Press ref={box} still={!!group}
      accessibilityRole={href !== undefined ? 'link' : 'button'}
      accessibilityLabel={about ? `${label}, ${about}` : label}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      disabled={disabled || loading}
      hitSlop={{ top: hitSlop(t, height), bottom: hitSlop(t, height) }}
      onPress={() => (href !== undefined ? go(href) : press?.())}
      {...more}
      style={[
        {
          minHeight: height,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: t.space.related,
          paddingVertical: t.space.tight,
          paddingHorizontal: size === 'lg' ? t.space.inset : t.space.group,
          ...corners(group?.place, size === 'lg' ? t.radius.buttonLg : t.radius.button),
          backgroundColor,
          ...(raised ? { boxShadow: raised.edge } : {}),
        },
        fullWidth ? { alignSelf: 'stretch' } : hug,
        style,
      ]}
    >
      {icon && (loading ? progress : <Glyph pressed name={icon} color={color} />)}
      {doneLabel ? (
        <Swap show={done ? 1 : 0}>{[words, <><Glyph name="check" color={color} /><NativeText style={[t.text.button, { color }]}>{doneLabel}</NativeText></>]}</Swap>
      ) : words}
      {loading && !icon && <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>{progress}</View>}
      {done && celebrate ? <Burst /> : null}
      {over && !loading && !done ? over(again) : null}
    </Press>
  );
}
