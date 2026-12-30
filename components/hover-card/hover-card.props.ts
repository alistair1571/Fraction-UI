import type { ReactElement, ReactNode } from 'react';

export interface HoverCardProps {
  children: ReactElement;
  preview: ReactNode;
  onOpen?: () => void;
}
