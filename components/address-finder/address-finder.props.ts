export interface AddressFinderProps {
  label: string;
  value: { line1: string; line2?: string; town: string; postcode: string; country?: string } | null;
  onChange: (value: { line1: string; line2?: string; town: string; postcode: string; country?: string } | null) => void;
  find: (text: string, inside?: string) => Promise<{ id: string; label: string; detail?: string; more?: boolean }[]>;
  get: (id: string) => Promise<{ line1: string; line2?: string; town: string; postcode: string; country?: string }>;
  hint?: string;
  error?: string;
  disabled?: boolean;
}
