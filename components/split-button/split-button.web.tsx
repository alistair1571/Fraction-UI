'use client';
import '../button/button.css';
import { Button } from '../button/button.web';
import { Glyph } from '../icon/icon.web';
import { MenuList } from '../shared/menu-list.web';
import './split-button.css';
import type { SplitButtonProps } from './split-button.props';

export function SplitButton({ label, onPress, items, moreLabel, variant = 'primary', size = 'md', loading, disabled }: SplitButtonProps) {
  return (
    <MenuList items={items} title={moreLabel} name={moreLabel} className="ds-split" role="group" aria-label={label} data-variant={variant}>
      {(trigger, open) => (
        <>
          <Button label={label} variant={variant} size={size} loading={loading} disabled={disabled} onPress={onPress} />
          <button {...trigger} className="ds-button ds-split-more" data-variant={variant} data-size={size} data-off={disabled || undefined} aria-label={moreLabel} title={open ? undefined : moreLabel} disabled={disabled || loading}><Glyph name="expand" /></button>
        </>
      )}
    </MenuList>
  );
}
