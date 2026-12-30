/** The one figure in some words, as £4,210 or 12 days. Null when there is none, or several, as in a date. */
export function figureIn(text: string): number | null {
  const found = text.match(/\d[\d,]*(?:\.\d+)?/g);
  if (found?.length !== 1 || /[a-z]{4,}/i.test(text)) return null;
  const n = Number(found[0].replace(/,/g, ''));
  return /[-−–]\s*[^\d\s]?\d/.test(text) ? -n : n;
}
