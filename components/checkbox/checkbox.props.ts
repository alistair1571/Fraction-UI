export interface CheckboxProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  detail?: string;
  mixed?: boolean;
  error?: string;
  disabled?: boolean;
}
