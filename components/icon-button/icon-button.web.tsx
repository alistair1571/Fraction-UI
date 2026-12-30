'use client';
import { useContext } from 'react';
import { Glyph } from '../icon/icon.web';
import { Grouped } from '../shared/grouped';
import { useAnchor } from '../shared/provider.web';
import { Tipped } from '../shared/tipped';
import './icon-button.css';
import type { IconButtonProps } from './icon-button.props';

export function IconButton({ icon: off, label, onPress, href, variant: look = 'plain', size: own = 'md', selected, selectedIcon, disabled }: IconButtonProps) {
  const group = useContext(Grouped);
  const icon = selected && selectedIcon ? selectedIcon : off;
  const variant = group ? 'filled' : look;
  const size = group?.size ?? own;
  const anchor = useAnchor(href ?? '');
  const shared = { className: 'ds-icon-button', 'data-variant': variant, 'data-size': size, 'data-turns': selectedIcon ? true : undefined, 'data-off': disabled || undefined, 'aria-label': label, title: useContext(Tipped) ? undefined : label };
  if (href !== undefined) {
    return disabled
      ? <a {...shared} role="link" aria-disabled="true"><Glyph name={icon} /></a>
      : <a {...shared} {...anchor}><Glyph name={icon} /></a>;
  }
  return <button {...shared} type="button" disabled={disabled} aria-pressed={selected} onClick={onPress}><Glyph name={icon} /></button>;
}
