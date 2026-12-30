export interface ChipGroupProps {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  options: { value: string; label: string; count?: number }[];
  scroll?: boolean;
}
