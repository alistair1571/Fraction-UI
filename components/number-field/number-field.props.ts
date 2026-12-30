export interface NumberFieldProps {
  value: number | null;
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  size?: 'sm' | 'lg';
  label?: string;
  add?: string;
  saving?: boolean;
  disabled?: boolean;
}
/** Why there can be no more, in the words of a shop. */
export const allOf = (max: number) => `${max} left`;
