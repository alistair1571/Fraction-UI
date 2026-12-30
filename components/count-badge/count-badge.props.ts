import type { ReactElement } from 'react';

export interface CountBadgeProps {
  count: number;
  label: string;
  children?: ReactElement;
  dot?: boolean;
}
export const face = (count: number) => (count > 99 ? '99+' : String(count));
/** Reads the count with its control, as one: Inbox, 3 unread messages. */
export const named = (own: unknown, count: number, label: string) => `${typeof own === 'string' ? `${own}, ` : ''}${count} ${label}`;
