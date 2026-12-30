import { find } from '../combobox/find';

/** Someone who can be named with @. */
export interface Named { id: string; name: string; detail?: string; src?: string }
/** A name inside the words, from the @ to its last letter. */
export interface Place { from: number; to: number; id: string }

const letter = /[\p{L}\p{N}]/u;
/** What is being typed after an @, just before the caret. An email address is not one, as its @ follows a letter. */
export function asked(text: string, caret: number): { from: number; query: string } | undefined {
  const [, query] = /(?:^|[\s(“"'])@([\p{L}\p{N}’'.-]*(?: [\p{L}\p{N}’'.-]*)?)$/u.exec(text.slice(Math.max(0, caret - 60), caret)) ?? [];
  return query === undefined ? undefined : { from: caret - query.length - 1, query };
}
/** Every name in the words, in order. The longest name wins, so Asha Rao is not read as Asha. */
export function namesIn(text: string, people: readonly Named[] = []): Place[] {
  const longest = [...people].sort((a, b) => b.name.length - a.name.length);
  const out: Place[] = [];
  for (let i = text.indexOf('@'); i >= 0; i = text.indexOf('@', i + 1)) {
    if (i && letter.test(text[i - 1]!)) continue;
    const one = longest.find((p) => text.startsWith(p.name, i + 1) && !letter.test(text[i + 1 + p.name.length] ?? ''));
    if (one) out.push({ from: i, to: i + 1 + one.name.length, id: one.id });
  }
  return out;
}
export const idsIn = (text: string, people?: readonly Named[]) => [...new Set(namesIn(text, people).map((x) => x.id))];
/** Who fits what is typed. Someone already named is left out. */
export function fits(people: readonly Named[], query: string, text: string): Named[] {
  if (query.startsWith(' ')) return [];
  const already = idsIn(text, people);
  const free = people.filter((p) => !already.includes(p.id));
  const found = find(free.map((p) => ({ value: p.id, label: p.name })), query).map((x) => x.value);
  return free.filter((p) => found.includes(p.id)).slice(0, 6);
}
/** The words with a name put in, and where the caret goes. */
export function put(text: string, from: number, caret: number, name: string): { text: string; caret: number } {
  const after = text.slice(caret);
  const gap = /^\s/.test(after) ? '' : ' ';
  return { text: `${text.slice(0, from)}@${name}${gap}${after}`, caret: from + name.length + 2 };
}
/** One letter rubbed out at either end of a name takes the whole name. */
export function whole(was: string, now: string, people?: readonly Named[]): { text: string; caret: number } | undefined {
  if (!people?.length || now.length !== was.length - 1) return undefined;
  let i = 0;
  while (i < now.length && now[i] === was[i]) i++;
  if (was.slice(i + 1) !== now.slice(i)) return undefined;
  const hit = namesIn(was, people).find((x) => i === x.to - 1 || i === x.from);
  return hit && { text: was.slice(0, hit.from) + was.slice(hit.to), caret: hit.from };
}
/** The words in pieces, each marked if it is a name. */
export function parts(text: string, people?: readonly Named[]): { text: string; name: boolean; from: number }[] {
  const out: { text: string; name: boolean; from: number }[] = [];
  let at = 0;
  for (const x of namesIn(text, people)) {
    if (x.from > at) out.push({ text: text.slice(at, x.from), name: false, from: at });
    out.push({ text: text.slice(x.from, x.to), name: true, from: x.from });
    at = x.to;
  }
  if (at < text.length) out.push({ text: text.slice(at), name: false, from: at });
  return out;
}
