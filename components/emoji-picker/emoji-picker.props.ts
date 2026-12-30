export type Tone = 0 | 1 | 2 | 3 | 4 | 5;
export interface EmojiPickerProps {
  onPick: (emoji: string) => void;
  recent?: string[];
  tone?: Tone;
  onTone?: (tone: Tone) => void;
}
export interface Emoji { emoji: string; name: string; words: string; tones: boolean }
export interface Group { name: string; items: Emoji[] }
export const across = 8;
export const toneNames = ['Yellow', 'Light skin', 'Medium light skin', 'Medium skin', 'Medium dark skin', 'Dark skin'] as const;

let held: Promise<Group[]> | undefined;
/** The list, fetched when it is first needed and then kept. */
export const load = () => (held ??= import('./emoji-data').then(({ data }) => data.map(([name, lines]) => ({ name, items: lines.split('\n').map((l) => { const [emoji, words, other, tones] = l.split('|'); return { emoji: emoji!, name: words!, words: other!, tones: tones === '1' }; }) })), (e) => { held = undefined; throw e; }));

/** An emoji in a skin tone. The mark goes after the first sign, and takes the place of the one that asks for colour. */
export function toned(e: Emoji, tone: Tone): string {
  if (!tone || !e.tones) return e.emoji;
  const [first, ...rest] = [...e.emoji];
  return first + String.fromCodePoint(0x1f3fa + tone) + rest.filter((c, i) => i > 0 || c !== '\ufe0f').join('');
}
const bare = (e: string) => e.replace(/[\u{1f3fb}-\u{1f3ff}\ufe0f]/gu, '');
/** What fits the words. A whole name comes before a start, and a name before an everyday word. */
export function search(groups: readonly Group[], query: string): Emoji[] {
  const asked = query.toLowerCase().split(/\s+/).filter(Boolean);
  const score = (e: Emoji) => {
    const name = e.name.split(/[^\p{L}\p{N}]+/u);
    const other = e.words.split(' ');
    let sum = 0;
    for (const q of asked) {
      const best = e.name === q ? 0 : name[0] === q ? 1 : name.includes(q) ? 2 : other.includes(q) ? 3 : name.some((w) => w.startsWith(q)) ? 4 : other.some((w) => w.startsWith(q)) ? 5 : Infinity;
      sum += best;
    }
    return sum;
  };
  return groups.flatMap((g) => g.items).map((e) => [score(e), e] as const).filter(([s]) => s < Infinity).sort((a, b) => a[0] - b[0]).map(([, e]) => e);
}
export type Row = { head: string; group: number } | { cells: Emoji[]; from: number; group: number };
/** Rows of the grid, headings among them. from counts the emoji before each row. */
export function rowsOf(groups: readonly Group[]): Row[] {
  let from = 0;
  return groups.flatMap((g, group) => {
    const out: Row[] = [{ head: g.name, group }];
    for (let i = 0; i < g.items.length; i += across) { const cells = g.items.slice(i, i + across); out.push({ cells, from, group }); from += cells.length; }
    return out;
  });
}
/** The ones used lately, as they are in the list, two rows at most. */
export function lately(groups: readonly Group[], recent: readonly string[] = []): Emoji[] {
  const all = groups.flatMap((g) => g.items);
  return recent.slice(0, 2 * across).map((r) => { const e = all.find((x) => bare(x.emoji) === bare(r)); return { emoji: r, name: e?.name ?? 'emoji', words: '', tones: false }; });
}
