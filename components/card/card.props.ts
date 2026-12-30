import type { ReactElement, ReactNode } from 'react';
import type { Press } from '../shared/types';

interface Base {
  children: ReactNode;
  level?: 2 | 3 | 4;
  tone?: 'surface' | 'sunken';
  inset?: 'card' | 'none';
}
/** One with more to show needs a title too, and opens by it. A pressable card needs a title, because the title is its name. It cannot hold an action. */
export type CardProps = Base & (
  | { title?: string; action?: ReactNode; href?: undefined; onPress?: undefined; more?: undefined; open?: undefined; onOpen?: undefined; grows?: undefined; shine?: boolean }
  | ({ title: string; action?: never; more?: undefined; open?: undefined; onOpen?: undefined; grows?: undefined; shine?: boolean } & Press)
  | { title: string; action?: never; href?: undefined; onPress?: undefined; more: ReactNode; open?: boolean; onOpen?: (open: boolean) => void; grows?: 'down' | 'over'; shine?: undefined }
);

/** How far one that shines leans, in degrees, for a pointer from 0 to 1 across it and down it. */
export const leans = (x: number, y: number) => ({ across: (x - 0.5) * 16, down: (0.5 - y) * 14 });

export interface TrayProps {
  children: ReactElement;
  title: string;
  detail?: string;
  level?: 2 | 3 | 4;
}
