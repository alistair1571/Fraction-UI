import type { IconName } from '../icon/icons';

export interface SegmentedControlProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; icon?: IconName }[];
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  labels?: 'all' | 'chosen';
}
