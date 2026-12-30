import { useContext } from 'react';
import { Glyph } from '../icon/icon.native';
import { Grouped } from '../shared/grouped';
import { Press } from '../shared/motion.native';
import { corners, useGo, useHug, useTokens } from '../shared/provider.native';
import { controlSize, hitSlop } from '../shared/theme.native';
import type { IconButtonProps } from './icon-button.props';

export function IconButton({ icon: off, label, onPress, href, variant: look = 'plain', size: own = 'md', selected, selectedIcon, disabled }: IconButtonProps) {
  const t = useTokens();
  const go = useGo();
  const hug = useHug();
  const group = useContext(Grouped);
  const variant = group ? 'filled' : look;
  const size = group?.size ?? own;
  const side = controlSize(t, size);
  const icon = selected && selectedIcon ? selectedIcon : off;
  // Where the icon itself says that it is on, the ground stays quiet.
  const strong = (variant === 'primary' || (selected && !selectedIcon)) && !disabled;
  const backgroundColor = strong ? t.color.action : variant === 'plain' && !selected ? 'transparent' : variant === 'filled' ? t.color.soft : t.color.sunken;
  return (
    <Press still={!!group} by={t.motion.pressScale - 0.05}
      accessibilityRole={href !== undefined ? 'link' : 'button'}
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, ...(selected === undefined ? {} : { selected }) }}
      disabled={disabled}
      hitSlop={group ? { top: hitSlop(t, side), bottom: hitSlop(t, side) } : hitSlop(t, side)}
      onPress={() => (href !== undefined ? go(href) : onPress?.())}
      style={[
        { width: side, height: side, alignItems: 'center', justifyContent: 'center', ...corners(group?.place, size === 'lg' ? t.radius.buttonLg : t.radius.button), backgroundColor, opacity: disabled && !group ? 0.6 : 1 },
        hug,
      ]}
    >
      <Glyph pressed name={icon} color={strong ? t.color.onAction : disabled || (selectedIcon && !selected) ? t.color.inkMuted : t.color.ink} />
    </Press>
  );
}
