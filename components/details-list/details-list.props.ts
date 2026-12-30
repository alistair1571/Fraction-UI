import type { ReactNode } from 'react';

export interface DetailsListProps {
  label: string;
  items: { label: string; value?: string | null; show?: ReactNode; copy?: boolean; href?: string }[];
  columns?: 1 | 2;
  loading?: boolean;
}
export const notSet = 'Not set';
/** Uneven widths, so it reads as text that is on its way. */
export const lengths = ['46%', '34%', '58%', '40%', '28%'] as const;
