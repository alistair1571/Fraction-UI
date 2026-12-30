import type { Action } from '../shared/types';

export interface AlertProps {
  title: string;
  tone?: 'muted' | 'positive' | 'caution' | 'negative';
  detail?: string;
  action?: Action;
  onClose?: () => void;
  level?: 2 | 3 | 4;
}
/** Each tone has its own shape, so it never relies on colour. */
export const alertIcons = { muted: 'info', positive: 'success', caution: 'warning', negative: 'error' } as const;
