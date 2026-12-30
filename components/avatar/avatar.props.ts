export interface AvatarProps {
  name: string;
  src?: string;
  kind?: 'person' | 'organisation';
  size?: 'sm' | 'md' | 'lg';
  announce?: boolean;
}
