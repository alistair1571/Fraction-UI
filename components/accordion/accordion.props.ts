import type { ReactNode } from 'react';

export interface AccordionProps {
  items: { title: string; value?: string; content: ReactNode }[];
  level?: 2 | 3 | 4;
  startOpen?: number[];
  title?: string;
  more?: ReactNode;
  find?: boolean;
}
