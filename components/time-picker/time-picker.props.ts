export interface TimePickerProps {
  value: string | null;
  onChange: (value: string | null) => void;
  every?: number;
  min?: string;
  max?: string;
  from?: string;
  dial?: boolean;
  locale?: string;
  label?: string;
  disabled?: boolean;
}
