import type { ReactNode } from 'react';

export interface CallToActionProps {
  title: string;
  text?: string;
  action: ReactNode;
  terms?: string;
  next?: string[];
  panel?: boolean;
  level?: 2 | 3;
}
