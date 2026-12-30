import type { ReactNode } from 'react';
import type { IconName } from '../icon/icons';
import type { Size } from '../shared/types';

export type PopoverProps = {
  label: string;
  children?: ReactNode;
  detail?: string;
  icon?: IconName;
  about?: string;
  size?: Size;
  count?: { count: number; label: string };
} & ({ title?: string; action?: undefined } | { title: string; action: { label: string; onPress: () => void; variant?: 'primary' | 'danger' } });
