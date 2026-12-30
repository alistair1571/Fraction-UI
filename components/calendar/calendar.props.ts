export interface CalendarProps {
  label: string;
  value: string | null;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  unavailable?: (day: string) => boolean;
  note?: (day: string) => string | undefined;
  onMonth?: (month: string) => void;
  busy?: boolean;
  nextFree?: string;
  locale?: string;
}
