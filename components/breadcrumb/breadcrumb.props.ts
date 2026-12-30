export interface BreadcrumbProps {
  items: { label: string; href: string }[];
  current: string;
}
/** A long name loses its middle, so its beginning and its ending still show. */
export const cut = (text: string) => (text.length > 32 ? `${text.slice(0, 18).trimEnd()}…${text.slice(-12).trimStart()}` : text);
/** More levels than this fold. */
export const most = 4;
