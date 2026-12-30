import type { ReactNode } from 'react';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  action: { label: string; onPress: () => void; variant?: 'primary' | 'danger' };
  detail?: string;
  cancelLabel?: string;
  loading?: boolean;
  error?: string;
  children?: ReactNode;
  typed?: string;
}

/** Delete Marlow Studio, asked for in words: Type Marlow Studio to delete it. */
export const toType = (typed: string, label: string) => `Type ${typed} to ${label.trim().split(/\s+/)[0]!.toLowerCase()} it`;
const plain = (x: string) => x.trim().replace(/\s+/g, ' ').toLowerCase();
/** Capitals, and spaces at the ends, do not matter. */
export const isTyped = (typed: string, text: string) => plain(typed) === plain(text);
