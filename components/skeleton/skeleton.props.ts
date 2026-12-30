import type { ReactNode } from 'react';

export interface SkeletonProps {
  label: string;
  shape?: 'rows' | 'text' | 'figure';
  count?: number;
  picture?: boolean;
  children?: ReactNode;
  ready?: boolean;
}
/** How long to wait before anything shows, and before the words do. In milliseconds, and repeated in skeleton.css. */
export const waits = { blocks: 300, words: 5000 };
/** Uneven widths, so it reads as text and not as a table. */
export const widths = ['42%', '56%', '36%', '49%', '39%'] as const;
