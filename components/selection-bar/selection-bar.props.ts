import type { IconName } from '../icon/icons';

export interface SelectionBarProps {
  count: number;
  actions: { label: string; icon?: IconName; tone?: 'negative'; onPress: () => void | Promise<void> }[];
  onClear: () => void;
  noun?: { one: string; many: string };
  total?: number;
  onAll?: () => void;
  within?: boolean;
}
/** What stands after the figure: photo, photos or chosen. */
/** What stands after the figure when something else has to be said there, such as of 14 could not be done. */
export interface Says { says?: string }
export const wordsOf = (count: number, noun?: SelectionBarProps['noun']) => (noun ? (count === 1 ? noun.one : noun.many) : 'chosen');
/** The same in full, for people who hear it: 3 photos chosen. */
export function saidOf({ count, noun, total }: Pick<SelectionBarProps, 'count' | 'noun' | 'total'>): string {
  if (!count) return '';
  return `${total && count >= total ? 'All ' : ''}${count}${noun ? ` ${wordsOf(count, noun)}` : ''} chosen`;
}
