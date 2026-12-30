import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../button/button.native';
import { Glyph } from '../icon/icon.native';
import { Grouped } from '../shared/grouped';
import { MenuList } from '../shared/menu-list.native';
import { Press } from '../shared/motion.native';
import { Layout, corners, useHug, useTokens } from '../shared/provider.native';
import { Seam } from '../shared/seam.native';
import { controlSize, hitSlop } from '../shared/theme.native';
import type { SplitButtonProps } from './split-button.props';

export function SplitButton({ label, onPress, items, moreLabel, variant = 'primary', size = 'md', loading, disabled }: SplitButtonProps) {
  const t = useTokens();
  const hug = useHug();
  const [open, setOpen] = useState(false);
  const side = controlSize(t, size);
  const slop = hitSlop(t, side);
  const strong = variant === 'primary' && !disabled;
  return (
    <>
      <View style={[{ flexDirection: 'row', flexShrink: 1 }, hug]}>
        <Layout.Provider value={{ row: true, stretch: false }}>
          <Grouped.Provider value={{ size, variant, place: 'start' }}><Button label={label} loading={loading} disabled={disabled} onPress={onPress} /></Grouped.Provider>
          <Seam strong={strong} />
          <Press still
            accessibilityRole="button"
            accessibilityLabel={moreLabel}
            accessibilityState={{ expanded: open, disabled: !!(disabled || loading) }}
            disabled={disabled || loading}
            hitSlop={{ top: slop, bottom: slop }}
            onPress={() => setOpen(true)}
            style={[{ minWidth: Math.max(side, t.target), alignItems: 'center', justifyContent: 'center', ...corners('end', size === 'lg' ? t.radius.buttonLg : t.radius.button), backgroundColor: strong ? t.color.action : t.color.sunken }]}
          >
            <Glyph name="expand" color={strong ? t.color.onAction : disabled ? t.color.inkMuted : t.color.ink} />
          </Press>
        </Layout.Provider>
      </View>
      <MenuList title={moreLabel} items={items} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
