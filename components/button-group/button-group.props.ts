import type { ReactNode } from 'react';
import type { Size } from '../shared/types';

export interface ButtonGroupProps {
  label: string;
  children: ReactNode;
  size?: Size;
}
