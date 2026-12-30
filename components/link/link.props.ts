export interface LinkProps {
  children: string;
  href: string;
  standalone?: boolean;
  external?: boolean;
  tone?: 'default' | 'muted';
}
