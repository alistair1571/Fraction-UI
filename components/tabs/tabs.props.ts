import type { ReactNode } from 'react';

export interface TabsProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  items: { value: string; label: string; count?: number; content: ReactNode }[];
}
