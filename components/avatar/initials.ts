/** First and last word for a person, first two for an organisation. One letter at the smallest size. */
export function initials(name: string, kind: 'person' | 'organisation', size: 'sm' | 'md' | 'lg'): string {
  const words = name.split(/\s+/).map((w) => w.replace(/^["'“‘([.&-]+/, '')).filter(Boolean);
  const pick = words.length < 2 || size === 'sm' ? words.slice(0, 1) : [words[0]!, kind === 'person' ? words.at(-1)! : words[1]!];
  return pick.map((w) => [...w][0]!.toUpperCase()).join('');
}
