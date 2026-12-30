export interface ArticleCardProps {
  title: string;
  href: string;
  date?: string;
  about?: string;
  intro?: string;
  picture?: { src: string; alt: string };
  minutes?: number;
  line?: boolean;
  first?: boolean;
  read?: boolean;
  level?: 2 | 3 | 4;
  loading?: boolean;
  opens?: boolean;
}
/** Story · 1 July · 6 minutes. */
export const factsOf = ({ about, date, minutes }: Pick<ArticleCardProps, 'about' | 'date' | 'minutes'>) => [about, date, minutes ? `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}` : undefined].filter(Boolean).join(' · ');
