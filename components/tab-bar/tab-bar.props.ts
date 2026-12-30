import type { IconName } from '../icon/icons';

export interface TabBarProps {
  items: { value: string; label: string; icon: IconName; href?: string; count?: number; countLabel?: string }[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
}
