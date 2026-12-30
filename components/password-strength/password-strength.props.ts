export interface PasswordStrengthProps {
  value: string;
  min?: number;
  rules?: { label: string; met: (value: string) => boolean }[];
  onCheck?: (value: string) => Promise<boolean>;
}
