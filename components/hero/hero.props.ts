import type { ReactNode } from 'react';

interface Base {
  title: string;
  text: string;
  action: ReactNode;
  terms?: string;
  wide?: boolean;
  wash?: boolean;
}
/** A picture beside the words, or one behind the title that people open. */
export type HeroProps = Base & ({ picture?: ReactNode; inside?: undefined } | { inside: { label: string; picture: ReactNode }; picture?: undefined });
/** The two halves of a title. It parts at a line break, or at the space nearest the middle. */
export function halves(title: string): [string, string] {
  const spaces = [...title].flatMap((c, i) => (c === ' ' ? [i] : [])), own = title.indexOf('\n');
  const at = own >= 0 ? own : spaces.sort((a, b) => Math.abs(a - title.length / 2) - Math.abs(b - title.length / 2))[0] ?? title.length;
  return [title.slice(0, at).trim(), title.slice(at).trim()];
}
