export interface TagInputProps {
  value: string[];
  onChange: (value: string[]) => void;
  type?: 'text' | 'email';
  check?: (text: string) => string | undefined;
  max?: number;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
}
