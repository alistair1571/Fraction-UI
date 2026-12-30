import type { ReactElement } from 'react';

export interface FormFieldProps {
  label: string;
  children: ReactElement;
  hint?: string;
  error?: string;
  optional?: boolean;
}
