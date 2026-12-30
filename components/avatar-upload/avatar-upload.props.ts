import type { PickedFile } from '../shared/picked';

export interface AvatarUploadProps {
  name: string;
  src?: string;
  onSave: (picture: PickedFile) => Promise<true | string>;
  onRemove?: () => Promise<true | string>;
  kind?: 'person' | 'organisation';
  hint?: string;
}
