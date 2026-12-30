import type { PickedFile } from '../shared/picked';

const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} or ${words.at(-1)}`);
export const kinds = (accept: string[]) => list([...new Set(accept.map((x) => (x.toLowerCase() === 'jpeg' ? 'JPG' : x.toUpperCase())))]);
export const allowedText = (accept: string[], maxMb: number) => `${kinds(accept)}, up to ${maxMb} MB`;
const article = (word: string) => (/^([AEFHILMNORSX])/.test(word) ? 'an' : 'a');

/** 840 KB, 2.4 MB. */
export function sizeOf(bytes: number): string {
  if (bytes < 1000) return `${bytes} bytes`;
  if (bytes < 1e6) return `${Math.round(bytes / 1000)} KB`;
  return `${(bytes / 1e6).toFixed(bytes < 1e7 ? 1 : 0).replace(/\.0$/, '')} MB`;
}

/** Splits what was picked into files that may be added and reasons why others may not. */
export function sort(picked: PickedFile[], accept: string[], maxMb: number, several: boolean): { good: PickedFile[]; bad: string[] } {
  const good: PickedFile[] = [];
  const bad: string[] = [];
  const ends = accept.flatMap((x) => (/^jpe?g$/i.test(x) ? ['jpg', 'jpeg'] : [x.toLowerCase()]));
  for (const f of picked) {
    if (!ends.includes(f.name.split('.').at(-1)!.toLowerCase()) || !f.name.includes('.')) bad.push(`${f.name} is not ${article(kinds(accept))} ${kinds(accept)}`);
    else if (f.size === 0) bad.push(`${f.name} is empty`);
    else if ((f.size ?? 0) > maxMb * 1e6) bad.push(`${f.name} is ${sizeOf(f.size!)}. The most is ${maxMb} MB`);
    else if (!several && good.length) bad.push(`${f.name} was left out. Only one file is needed`);
    else good.push(f);
  }
  return { good, bad };
}

export type Row = { id: string; name: string; size?: number; progress?: number; error?: string; src?: string; href?: string };
export const stateOf = (f: Row) => (f.error ? 'failed' : f.progress === undefined ? 'done' : 'going');
/** The letters on the small sheet: PDF. */
export const endOf = (name: string) => (name.includes('.') ? name.split('.').at(-1)!.slice(0, 4).toUpperCase() : 'FILE');
/** One that opens large, over the page. Anything else opens by itself. */
export const isPicture = (f: Row) => !!f.src && /\.(jpe?g|png|gif|webp|avif|svg)$/i.test(f.name);
/** What to say about a file that has just changed. Nothing while it moves. */
export function news(before: Row[], now: Row[]): string {
  return now.flatMap((f) => {
    const was = before.find((x) => x.id === f.id);
    const state = stateOf(f);
    if (was && stateOf(was) === state) return [];
    return state === 'failed' ? `${f.name} failed. ${f.error}` : state === 'done' ? `${f.name} added` : `Sending ${f.name}`;
  }).join('. ');
}
