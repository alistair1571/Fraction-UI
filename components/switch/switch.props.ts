export interface SwitchProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  saving?: boolean;
  disabled?: boolean;
}
