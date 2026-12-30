import type { ReactNode } from 'react';
import type { Gap } from '../shared/types';

interface Base {
  children: ReactNode;
  gap: Gap;
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justify?: 'start' | 'center' | 'end' | 'between';
  wrap?: boolean;
  inset?: 'none' | 'card' | 'screen';
  grow?: boolean;
  rise?: boolean;
}
export type StackProps = Base & ({ direction?: 'column' | 'row'; rowFrom?: never } | { rowFrom: 'medium' | 'wide'; direction?: never });
