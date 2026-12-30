'use client';
import { Grouped } from '../shared/grouped';
import './button-group.css';
import type { ButtonGroupProps } from './button-group.props';

export function ButtonGroup({ label, children, size = 'md' }: ButtonGroupProps) {
  return <div className="ds-button-group" role="group" aria-label={label} data-size={size}><Grouped.Provider value={{ size, variant: 'secondary' }}>{children}</Grouped.Provider></div>;
}
