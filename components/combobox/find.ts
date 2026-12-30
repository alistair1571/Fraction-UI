import { plain } from '../select/match';
import type { ComboboxProps } from './combobox.props';

type Option = ComboboxProps['options'][number];
/** More than this are not drawn. People type another letter instead. */
export const most = 50;

/** Where each word that was typed starts a word of the text. null when one of them does not. */
export function hits(text: string, query: string): [number, number][] | null {
  const words = plain(query).split(/\s+/).filter(Boolean);
  const body = plain(text);
  const found: [number, number][] = [];
  for (const w of words) {
    let i = -1;
    do i = body.indexOf(w, i + 1); while (i > 0 && /[\p{L}\p{N}]/u.test(body[i - 1]!));
    if (i < 0) return null;
    found.push([i, i + w.length]);
  }
  return found;
}

/** The options that match, those that match by name first. */
export function find(options: Option[], query: string): Option[] {
  if (!query.trim()) return options;
  const byName = options.filter((o) => hits(o.label, query));
  return [...byName, ...options.filter((o) => !byName.includes(o) && hits(`${o.label} ${o.detail ?? ''}`, query))];
}

/** The text in pieces, each marked if it is what was typed. */
export function pieces(text: string, query: string): { text: string; on: boolean }[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  const ranges = words.flatMap((w) => hits(text, w) ?? []).sort((a, b) => a[0] - b[0]);
  const out: { text: string; on: boolean }[] = [];
  let at = 0;
  // Accents can make the plain text shorter than the real one. Then nothing is marked.
  if (plain(text).length !== text.length) return [{ text, on: false }];
  for (const [a, b] of ranges) { if (a < at) continue; if (a > at) out.push({ text: text.slice(at, a), on: false }); out.push({ text: text.slice(a, b), on: true }); at = b; }
  if (at < text.length) out.push({ text: text.slice(at), on: false });
  return out;
}
