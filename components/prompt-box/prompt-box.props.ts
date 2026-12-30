import type { Named } from '../shared/named';
import type { PickedFile } from '../shared/picked';

export interface PromptBoxProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onSend: () => void | Promise<boolean | void>;
  placeholder?: string;
  answering?: boolean;
  onStop?: () => void;
  files?: { id: string; name: string; src?: string; progress?: number; error?: string }[];
  onFiles?: (files: PickedFile[]) => void;
  onRemoveFile?: (id: string) => void;
  accept?: string[];
  choice?: { label: string; value: string; options: { value: string; label: string; detail?: string }[]; onChange: (value: string) => void };
  mentions?: Named[];
  starters?: string[];
  limit?: number;
  note?: string;
  disabled?: string;
}
type Files = NonNullable<PromptBoxProps['files']>;
export const going = (files: Files = []) => files.some((f) => !f.error && f.progress !== undefined && f.progress < 1);
/** What the count says, once there is a reason to look at it. */
export const left = (length: number, limit?: number) => (limit === undefined || length < limit * 0.9 ? undefined : length > limit ? `${(length - limit).toLocaleString('en-GB')} too many` : `${(limit - length).toLocaleString('en-GB')} left`);
/** What someone wrote comes back in front of anything they have written since. */
export const back = (sent: string, now: string) => (now.trim() ? `${sent}\n${now}` : sent);
