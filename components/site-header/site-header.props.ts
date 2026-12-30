import type { ReactNode } from 'react';

export interface SiteHeaderProps {
  name: string;
  mark?: ReactNode;
  links: { label: string; href: string; items?: { label: string; detail: string; href: string }[] }[];
  at: string;
  action?: ReactNode;
  signIn?: string;
}
