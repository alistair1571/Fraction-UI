import type { IconName } from '../icon/icons';
import type { MaybePress, Size } from '../shared/types';

export type MenuItem = { label: string; icon?: IconName; detail?: string; tone?: 'negative'; disabled?: boolean; chosen?: boolean; face?: { name: string; src?: string }; apart?: boolean } & MaybePress;
export interface MenuProps {
  label: string;
  items: MenuItem[];
  about?: string;
  person?: { name: string; detail?: string; src?: string };
  look?: 'icon' | 'button';
  size?: Size;
  rightClick?: boolean;
}
/** Actions that destroy something always come last. */
export const inOrder = (items: MenuItem[]) => [...items.filter((x) => !x.tone), ...items.filter((x) => x.tone)];
/** What the list is about, as a title. */
export const titleOf = (label: string, about?: string) => (about ?? label).replace(/^\p{L}/u, (c) => c.toUpperCase());
/** One of these is in use, so it is a choice and not a list of actions. */
export const choosing = (items: MenuItem[]) => items.some((x) => x.chosen !== undefined);
/** Teams have square pictures. People have round ones. */
export const kindOf = (items: MenuItem[], person?: MenuProps['person']) => (person && choosing(items) ? 'organisation' : 'person');
/** More choices than this get a field that searches them. */
export const searchAbove = 8;
export const isLong = (items: MenuItem[]) => choosing(items) && items.length > searchAbove;
