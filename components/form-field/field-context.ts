import { createContext } from 'react';

/** What a FormField tells the control inside it. */
export interface Field { id: string; label: string; hint?: string; error?: string; describedBy?: string; required: boolean }
export const FieldContext = createContext<Field | null>(null);
