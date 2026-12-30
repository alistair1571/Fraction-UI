import type { ReactNode } from 'react';

interface Place { label: string; href: string }
export interface SiteFooterProps {
  name: string;
  links?: Place[];
  groups?: { label: string; links: Place[] }[];
  contact?: Place[];
  legal?: string;
  legalLinks?: Place[];
  children?: ReactNode;
}
