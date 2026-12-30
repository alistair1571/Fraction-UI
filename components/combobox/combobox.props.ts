interface Base {
  options: { value: string; label: string; detail?: string; disabled?: boolean }[];
  onSearch?: (text: string) => Promise<void>;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
}
/** One answer, or a list of them with several. */
export type ComboboxProps = Base & (
  | { several?: false; value: string | null; onChange: (value: string | null) => void }
  | { several: true; value: string[]; onChange: (value: string[]) => void }
);
/** The same with the two kinds together, for the code inside. */
export type AnyCombobox = Base & { several?: boolean; value: string | null | string[]; onChange: (value: string | null | string[]) => void };
