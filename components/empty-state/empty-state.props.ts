import { useState } from 'react';
import type { OnPress } from '../button/button.props';

export interface EmptyStateProps {
  title: string;
  detail?: string;
  action?: { label: string } & ({ onPress: OnPress; href?: never } | { href: string; onPress?: never });
  main?: boolean;
  level?: 2 | 3 | 4;
  kind?: 'empty' | 'nothingFound' | 'closed' | 'broken';
  reference?: string;
}
export const words = { still: 'Still no answer.', asked: 'Asked' } as const;

/** Counts the tries that did not work. After the second there is a reference to give to whoever can help. */
export function useTries({ action, kind, reference }: EmptyStateProps) {
  const [tries, setTries] = useState(0);
  const failed = kind === 'broken' ? tries : 0;
  const press = action?.onPress;
  const onPress = press && kind === 'broken' ? () => {
    const got = press();
    if (!(got instanceof Promise)) { setTries((n) => n + 1); return undefined; }
    return got.then((ok) => { if (ok !== true) setTries((n) => n + 1); return ok; }, (e: unknown) => { setTries((n) => n + 1); throw e; });
  } : press;
  return { still: failed > 0 ? words.still : '', reference: failed > 1 ? reference : undefined, onPress: onPress as OnPress | undefined };
}
