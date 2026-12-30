export interface RadioGroupProps {
  label: string;
  value: string | null;
  onChange: (value: string) => void;
  options: { value: string; label: string; detail?: string; aside?: string; disabled?: boolean }[];
  hint?: string;
  error?: string;
  look?: 'plain' | 'rows' | 'cards';
  hideLabel?: boolean;
}
