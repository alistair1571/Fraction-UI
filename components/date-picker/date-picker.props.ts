export interface DatePickerProps {
  value: string | null;
  onChange: (value: string | null) => void;
  min?: string;
  max?: string;
  unavailable?: (day: string) => boolean;
  calendar?: boolean;
  reels?: boolean;
  locale?: string;
  label?: string;
  disabled?: boolean;
}
