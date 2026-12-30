import type { ReactNode } from 'react';
import type { IconName } from '../icon/icons';
import type { MaybePress } from '../shared/types';

export interface RowAction { label: string; icon: IconName; tone?: 'negative'; onPress: () => void | Promise<boolean | void> }

export type ListRowProps = {
  title: string;
  detail?: string;
  detailTone?: 'muted' | 'positive' | 'negative' | 'caution';
  value?: string;
  valueDetail?: string;
  valueTone?: 'muted' | 'positive' | 'negative' | 'caution';
  leading?: ReactNode;
  trailing?: ReactNode;
  disabled?: boolean;
  actions?: RowAction[];
} & MaybePress;

export interface ListProps {
  children: ReactNode;
  label: string;
  dividers?: boolean;
}

/** What a swipe does when it is let go. All the way does the first action, unless that destroys something. */
export function settle(pulled: number, width: number, open: number, first: RowAction | undefined): 'do' | 'open' | 'shut' {
  if (first && !first.tone && pulled > width * 0.55) return 'do';
  return pulled > open / 2 ? 'open' : 'shut';
}
/** With nothing to do at the end, it gets heavier past the last action. */
export const pull = (dx: number, open: number, first: RowAction | undefined) => Math.max(0, first?.tone && dx > open ? open + (dx - open) * 0.2 : dx);
