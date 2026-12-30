export interface InlineEditProps {
  label: string;
  value: string;
  onSave: (value: string) => Promise<true | string>;
  kind?: 'title' | 'heading' | 'body';
  placeholder?: string;
  lines?: number;
  disabled?: boolean;
  takes?: 'text' | 'choice' | 'date';
  options?: { value: string; label: string; detail?: string }[];
  show?: (value: string) => string;
}
/** State becomes Change state. */
export const nameOf = (label: string, verb: string) => `${verb} ${label.charAt(0).toLowerCase()}${label.slice(1)}`;
