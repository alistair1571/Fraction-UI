import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { slug } from '../shared/slug';
import { wordsOf } from '../shared/words';

export interface ArticleTextProps {
  children: ReactNode;
  title?: string;
  intro?: string;
  by?: { name: string; photo?: string; href?: string };
  date?: string;
  minutes?: number;
  contents?: boolean;
}
export interface ArticlePictureProps { src: string; alt: string; caption?: string; wide?: boolean }
export interface ArticleNoteProps { children: ReactNode }

/** The line under the author: when, and how long it takes. */
export const when = (date?: string, minutes?: number) => [date, minutes ? `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} to read` : undefined].filter(Boolean).join(' · ');

export interface Part { id: string; label: string; under?: { id: string; label: string }[] }
/** Gives each heading an address that no other heading has. */
export function addresses(taken: string[] = []) {
  const seen = new Set(taken);
  return (text: string) => { const base = slug(text) || 'part'; let id = base; for (let n = 2; seen.has(id); n++) id = `${base}-${n}`; seen.add(id); return id; };
}
/** The headings in the writing, with the smaller ones under the larger. */
export function partsOf(children: ReactNode): Part[] {
  const give = addresses();
  const out: Part[] = [];
  const walk = (node: ReactNode) => Children.forEach(node, (x) => {
    if (!isValidElement<{ children?: ReactNode; id?: string }>(x)) return;
    if (x.type === Fragment) { walk(x.props.children); return; }
    if (x.type !== 'h2' && x.type !== 'h3') return;
    const label = wordsOf(x.props.children);
    const part = { id: x.props.id ?? give(label), label };
    const last = out.at(-1);
    if (x.type === 'h3' && last) (last.under ??= []).push(part); else out.push(part);
  });
  walk(children);
  return out;
}
