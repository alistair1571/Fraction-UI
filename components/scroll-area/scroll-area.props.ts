import type { ReactNode } from 'react';

export interface ScrollAreaProps {
  label: string;
  children: ReactNode;
  direction?: 'vertical' | 'horizontal';
  height?: 'third' | 'half' | 'fill';
}
