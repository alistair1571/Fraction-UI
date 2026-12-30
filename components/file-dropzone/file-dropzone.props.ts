import type { PickedFile } from '../shared/picked';

export interface FileDropzoneProps {
  label: string;
  files: { id: string; name: string; size?: number; progress?: number; error?: string; src?: string; href?: string }[];
  onAdd: (files: PickedFile[]) => void;
  onRemove: (id: string) => void;
  onRetry?: (id: string) => void;
  accept: string[];
  maxMb?: number;
  several?: boolean;
  hint?: string;
  error?: string;
  disabled?: boolean;
}
