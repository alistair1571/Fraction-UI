import type { Named } from '../shared/named';

export interface InputProps {
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'phone' | 'address' | 'town' | 'postcode' | 'url' | 'password' | 'code' | 'number' | 'money' | 'search';
  label?: string;
  placeholder?: string;
  prefix?: string;
  suffix?: string;
  country?: string;
  onCountry?: (country: string) => void;
  lines?: number;
  mentions?: Named[];
  onMentions?: (ids: string[]) => void;
  onSubmit?: () => void;
  onBlur?: () => void;
  readOnly?: boolean;
  disabled?: boolean;
  folds?: boolean;
  scrub?: { min?: number; max?: number; step?: number };
}
