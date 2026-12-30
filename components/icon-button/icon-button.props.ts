import type { IconName } from '../icon/icons';
import type { Press, Size } from '../shared/types';

export type IconButtonProps = {
  icon: IconName;
  label: string;
  variant?: 'plain' | 'filled' | 'primary';
  size?: Size;
  selected?: boolean;
  selectedIcon?: IconName;
  disabled?: boolean;
} & Press;
