import type { ReactElement } from 'react';

export interface TooltipProps {
  label: string;
  children: ReactElement;
  shortcut?: string;
  side?: 'top' | 'bottom';
}
