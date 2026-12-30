import type { ReactNode } from 'react';
import type { TextKind, Tone } from '../shared/types';

export interface TextProps {
  children: ReactNode;
  kind?: TextKind;
  tone?: Tone;
  numeric?: boolean;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  lines?: number;
  align?: 'start' | 'center' | 'end';
  whenChanged?: 'roll' | 'lines';
}
