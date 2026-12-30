import { createContext } from 'react';
import type { Size } from './types';

/** For a button joined to others: one size and one look for them all. place is where it stands, which native needs for its corners. */
export const Grouped = createContext<{ size: Size; variant: 'primary' | 'secondary'; place?: 'start' | 'middle' | 'end' } | undefined>(undefined);
