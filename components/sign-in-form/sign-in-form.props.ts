import type { ReactNode } from 'react';

export interface SignInFormProps {
  title: string;
  mode?: 'in' | 'up';
  onEmail?: (email: string) => Promise<true | string>;
  onCode?: (email: string, code: string) => Promise<true | string>;
  onPassword?: (email: string, password: string) => Promise<true | string>;
  forgotHref?: string;
  accounts?: { name: 'Apple' | 'Google' | 'Microsoft'; onPress: () => void }[];
  terms?: ReactNode;
  other?: { label: string; link: string; href: string };
}
