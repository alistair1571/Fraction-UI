import type { ReactNode } from 'react';

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  action?: { label: string; onPress: () => void };
  loading?: boolean;
  error?: string;
  unsaved?: boolean;
  top?: ReactNode;
  second?: { label: string; onPress: () => void };
}
export const leaving = { ask: 'Leave without saving?', stay: 'Keep editing', go: 'Leave' } as const;
