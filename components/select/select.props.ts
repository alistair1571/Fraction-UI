export interface SelectProps {
  value: string | null;
  onChange: (value: string) => void;
  options: { value: string; label: string; detail?: string; disabled?: boolean }[];
  label?: string;
  placeholder?: string;
  disabled?: boolean;
}
