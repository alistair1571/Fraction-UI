/** The words of a sentence that is written again. Each keeps who it is for as long as it stays. */
export interface Word { id: number; text: string }
export const split = (text: string) => text.split(/(\n)|[ \t]+/).filter(Boolean);
/** The next sentence. A word that is in both, in the same order, keeps who it is, so that it can stay or slide over. */
export function keep(was: Word[], text: string): Word[] {
  const next = split(text);
  const best = Array.from({ length: was.length + 1 }, () => Array<number>(next.length + 1).fill(0));
  for (let i = was.length - 1; i >= 0; i--) for (let j = next.length - 1; j >= 0; j--) best[i]![j] = was[i]!.text === next[j] ? best[i + 1]![j + 1]! + 1 : Math.max(best[i + 1]![j]!, best[i]![j + 1]!);
  let id = Math.max(0, ...was.map((w) => w.id));
  const out: Word[] = [];
  for (let i = 0, j = 0; j < next.length;) {
    if (i < was.length && was[i]!.text === next[j]) { out.push(was[i++]!); j++; }
    else if (i < was.length && best[i + 1]![j]! >= best[i]![j + 1]!) i++;
    else out.push({ id: ++id, text: next[j++]! });
  }
  return out;
}
