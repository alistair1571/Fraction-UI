export interface DateRangePickerProps {
  value: { start: string | null; end: string | null };
  onChange: (value: { start: string | null; end: string | null }) => void;
  names?: [string, string];
  min?: string;
  max?: string;
  unavailable?: (day: string) => boolean;
  picks?: { label: string; start: string; end: string }[];
  locale?: string;
  label?: string;
  disabled?: boolean;
}
