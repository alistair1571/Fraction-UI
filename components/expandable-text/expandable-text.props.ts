export interface ExpandableTextProps {
  children: string;
  about: string;
  lines?: number;
  kind?: 'body' | 'small';
}
/** Fewer hidden lines than this are not worth a press, so they are shown. */
export const worthHiding = 3;
/** One gap between paragraphs, however many blank lines were typed. */
export const tidy = (s: string) => s.trim().replace(/\n\s*\n\s*/g, '\n\n');
