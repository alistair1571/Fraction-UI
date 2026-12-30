import type { Size } from '../shared/types';

export interface SplitButtonProps {
  label: string;
  onPress: () => void;
  items: { label: string; onPress: () => void; detail?: string; disabled?: boolean }[];
  moreLabel: string;
  variant?: 'primary' | 'secondary';
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
}
