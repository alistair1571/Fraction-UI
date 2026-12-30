// Colour sums, in one place: used to work out a brand's colours and to check them.
const parts = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
const luminance = (hex: string) => {
  const [r, g, b] = parts(hex).map((n) => n / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};
/** So much of one colour over another, from 0 to 1. */
export const mix = (top: string, under: string, share: number) => {
  const [a, b] = [parts(top), parts(under)];
  return `#${a.map((n, i) => Math.round(n * share + b[i]! * (1 - share)).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
};
/** What a translucent colour looks like on top of another. */
export const over = (top: string, under: string) => (top.length === 7 ? top : mix(top.slice(0, 7), under, parseInt(top.slice(7), 16) / 255));
/** The nearest shade of a colour that can be read on all of these, moving it towards black or white a little at a time. */
export function readable(colour: string, on: string[], least: number, dark: boolean): string {
  for (let i = 0; i <= 100; i++) {
    const c = mix(dark ? '#FFFFFF' : '#000000', colour, i / 100);
    if (on.every((x) => contrast(c, x) >= least)) return i ? c : colour;
  }
  return dark ? '#FFFFFF' : '#000000';
}
