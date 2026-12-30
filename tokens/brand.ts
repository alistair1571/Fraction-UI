// Turns a brand, which is a few choices in one JSON file, into every value in the contract.
// The names never change with a brand, so the components never change with one either.
import type { ColorToken, Font, TextStyle, Theme } from './contract.ts';
import { contrast, mix, over, readable } from './colour.ts';

export interface BrandColours {
  /** Behind everything. */
  page?: string;
  /** Cards, sheets and menus. */
  card?: string;
  /** Words. Supporting words are worked out from it. */
  ink?: string;
  /** The main button and what is chosen. */
  main?: string;
  /** The one brand colour: small marks, and the button that answers an alert. */
  accent?: string;
  /** Second buttons and tags. */
  tint?: string;
  /** Edges and dividers. */
  line?: string;
}
export interface BrandFont {
  family: string;
  fallback?: string;
  /** A .woff2. Leave it out for a font the project loads itself. */
  file?: string;
  /** A .woff2 of the slanted letters. */
  italic?: string;
  /** In an app, the name of the slanted letters. A phone cannot lean a font it was given. */
  nativeItalic?: string;
  /** More files of the same font, each with the letters it is for. */
  also?: { file: string; range: string; italic?: boolean }[];
  weights?: { light?: number; regular?: number; strong?: number };
  /** The name each weight is loaded under in an app. */
  native?: Record<string, string>;
}
export interface Brand {
  name: string;
  colour: BrandColours & { main: string };
  dark?: BrandColours;
  /** Five colours for charts, in order. Leave them out to keep Vellum's. */
  chart?: string[];
  /** Corners of cards, buttons and fields. Tags and dialogs follow. */
  corner?: number;
  fonts?: { text?: BrandFont; headline?: BrandFont };
  /** Any one token, when the worked-out value is not right: { "light": { "positive": "#0A7A3C" } }. */
  tokens?: { light?: Partial<Record<ColorToken, string>>; dark?: Partial<Record<ColorToken, string>> };
}

const hex = /^#[0-9A-F]{6}$/i;
const known = { brand: ['name', 'colour', 'dark', 'chart', 'corner', 'fonts', 'tokens'], colour: ['page', 'card', 'ink', 'main', 'accent', 'tint', 'line'], font: ['family', 'fallback', 'file', 'italic', 'nativeItalic', 'also', 'weights', 'native'] };

/** Values may be plain, or { "$value": … } as Figma and other design token files write them. */
export function plain(x: unknown): unknown {
  if (Array.isArray(x)) return x.map(plain);
  if (!x || typeof x !== 'object') return x;
  if ('$value' in x) return plain((x as { $value: unknown }).$value);
  return Object.fromEntries(Object.entries(x).filter(([k]) => !k.startsWith('$')).map(([k, v]) => [k, plain(v)]));
}

/** Everything wrong with a brand file, in words. */
export function brandProblems(b: Brand, tokens: string[]): string[] {
  const out: string[] = [];
  const only = (where: string, o: object | undefined, names: string[]) => { for (const k of Object.keys(o ?? {})) if (!names.includes(k)) out.push(`${where}: ${k} is not something a brand can set. It can set ${names.join(', ')}`); };
  if (!b || typeof b !== 'object') return ['The brand file is empty'];
  only('The brand', b, known.brand);
  if (typeof b.name !== 'string' || !b.name) out.push('name is missing');
  if (!b.colour?.main) out.push('colour.main is missing. It is the colour of the main button');
  for (const [where, o] of [['colour', b.colour], ['dark', b.dark]] as const) {
    only(where, o, known.colour);
    for (const [k, v] of Object.entries(o ?? {})) if (known.colour.includes(k) && !hex.test(String(v))) out.push(`${where}.${k} must be written like #1A2B3C, and is ${v}`);
  }
  // Light mode is dark words on a light page. A brand that is dark by nature puts those colours under dark.
  const light = b.colour ?? {}, ground = [light.page, light.card].filter((x): x is string => hex.test(x ?? ''));
  if (ground.some((g) => contrast('#000000', g) < 10) || (hex.test(light.ink ?? '') && contrast('#FFFFFF', light.ink!) < 7)) out.push('colour is for light mode, so its page and card must be light and its ink dark. Put the colours of a dark page under dark');
  if (b.chart && (!Array.isArray(b.chart) || b.chart.length !== 5 || b.chart.some((c) => !hex.test(c)))) out.push('chart must be five colours written like #1A2B3C');
  if (b.corner !== undefined && !(typeof b.corner === 'number' && b.corner >= 0 && b.corner <= 24)) out.push('corner must be a number from 0 to 24');
  only('fonts', b.fonts, ['text', 'headline']);
  for (const [k, f] of Object.entries(b.fonts ?? {})) { only(`fonts.${k}`, f, known.font); if (!f?.family) out.push(`fonts.${k}.family is missing`); else if (/["\\;{}]/.test(f.family)) out.push(`fonts.${k}.family must be a plain name`); for (const x of Array.isArray(f?.also) ? f.also : []) if (!x?.file || !/^[U+0-9A-F\-, ?]+$/i.test(x.range ?? '')) out.push(`fonts.${k}.also needs a file, and a range written like U+0100-02BA`); }
  only('tokens', b.tokens, ['light', 'dark']);
  for (const m of ['light', 'dark'] as const) { only(`tokens.${m}`, b.tokens?.[m], tokens); for (const [k, v] of Object.entries(b.tokens?.[m] ?? {})) if (!/^#([0-9A-F]{6}|[0-9A-F]{8})$/i.test(String(v))) out.push(`tokens.${m}.${k} must be written like #1A2B3C, and is ${v}`); }
  return out;
}

/** White if it can nearly be read, as a brand colour can be darkened a little for it. Otherwise black. */
const wordsOn = (c: string, least: number) => (contrast('#FFFFFF', c) >= least ? '#FFFFFF' : '#000000');

/** The colours a brand's own choices do not decide. */
type Base = Record<Exclude<ColorToken, Worked>, string>;
type Worked = 'sunken' | 'soft' | 'line' | 'lineSoft' | 'controlLine' | 'inkMuted' | 'action' | 'onAction' | 'accent' | 'accentFill' | 'onAccent' | 'focus' | 'tray';

function charts(data: string[], surface: string, dark: boolean): Partial<Record<ColorToken, string>> {
  const step = (n: number) => mix(data[1]!, surface, n);
  return {
    ...Object.fromEntries(data.flatMap((x, i) => [[`data${i + 1}`, x], [`onData${i + 1}`, contrast('#FFFFFF', x) >= 4.5 ? '#FFFFFF' : '#000000']])),
    dataStep1: step(0.42), dataStep2: step(0.68), dataStep3: step(0.92), dataStep4: mix(dark ? '#FFFFFF' : '#000000', data[1]!, dark ? 0.32 : 0.36),
  };
}

function colours(c: BrandColours & { main: string }, chart: string[] | undefined, base: Base, dark: boolean): Record<ColorToken, string> {
  const surface = c.card ?? base.surface, canvas = c.page ?? base.canvas, ink = c.ink ?? base.ink;
  const accent = readable(c.accent ?? c.main, [surface], 3, dark);
  // Second buttons are many, so they take the main colour and not the accent, which is for small marks.
  const soft = c.tint ?? mix(c.main, surface, dark ? 0.24 : 0.16);
  const line = c.line ?? mix(ink, surface, dark ? 0.16 : 0.1);
  const sunken = mix(soft, surface, dark ? 0.7 : 0.45);
  const tray = `${soft}66`;
  const under = [canvas, surface, sunken, soft, over(tray, canvas)];
  const status = (k: 'positive' | 'negative' | 'caution', on: string[]) => readable(base[k], on, 4.5, dark);
  // A button keeps its own colour where it can. Its words are white if they can be, and black if not.
  const fill = (x: string) => { const words = wordsOn(x, 3); return words === '#FFFFFF' ? { fill: readable(x, [words], 4.5, false), words } : { fill: readable(x, [words], 4.5, true), words }; };
  const main = fill(c.main), strong = fill(accent);
  const drawn = chart ? charts(chart.map((x) => readable(x, [surface], 3, dark)), surface, dark) : {};
  return {
    ...base,
    canvas, surface, sunken, soft, line, lineSoft: `${line}80`, controlLine: readable(dark ? mix(ink, line, 0.16) : line, [canvas, surface], 1.2, dark),
    ink, inkMuted: readable(mix(ink, surface, 0.6), under, 4.5, dark),
    action: main.fill, onAction: main.words, accent, accentFill: strong.fill, onAccent: strong.words,
    positive: status('positive', [...under, base.positiveSoft]), negative: status('negative', [...under, base.negativeSoft]), caution: status('caution', under),
    focus: readable(c.main, under, 3, dark), tray,
    ...drawn,
  };
}

/** As Expo's Google font packages name them. */
const spoken: Record<number, string> = { 100: 'Thin', 200: 'ExtraLight', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold', 900: 'Black' };
const base = (path: string) => path.split('/').at(-1)!;
const font = (f: BrandFont): Font => {
  const weights = [f.weights?.light, f.weights?.regular ?? 400, f.weights?.strong].filter((w): w is number => !!w);
  return { family: f.family, fallback: f.fallback ?? 'system-ui, sans-serif', native: Object.fromEntries(weights.map((w) => [w, f.native?.[w] ?? `${f.family.replaceAll(' ', '')}_${w}${spoken[w] ?? ''}`])), ...(f.file ? { file: base(f.file) } : {}), ...(f.italic ? { italic: base(f.italic) } : {}), ...(f.nativeItalic ? { nativeItalic: f.nativeItalic } : {}), ...(f.also ? { also: f.also.map((x) => ({ ...x, file: base(x.file) })) } : {}) };
};

/** What stays the same for every brand: sizes, spacing, movement and the way of composing a screen. Weights are named, as each font has its own. */
export interface Foundation extends Omit<Theme, 'color' | 'font' | 'text' | 'radius'> {
  color: { light: Base; dark: Base };
  fonts: { text: BrandFont; headline: BrandFont };
  text: Record<keyof Theme['text'], Omit<TextStyle, 'weight'> & { weight: 'light' | 'regular' | 'strong' }>;
}

export function themeFrom(b: Brand, f: Foundation): Theme {
  const { color, text, fonts, ...rest } = f;
  const corner = b.corner ?? 8;
  const letters = { body: b.fonts?.text ?? fonts.text, heading: b.fonts?.headline ?? b.fonts?.text ?? fonts.headline };
  const weight = (at: 'body' | 'heading', w: 'light' | 'regular' | 'strong') => letters[at].weights?.[w] ?? letters[at].weights?.regular ?? 400;
  // In the dark a very dark brand colour gives way to near-white, so the main button still stands out.
  const main = b.dark?.main ?? (contrast(b.colour.main, b.dark?.card ?? color.dark.surface) < 3 ? color.dark.ink : b.colour.main);
  return {
    ...rest,
    color: {
      light: { ...colours(b.colour, b.chart, color.light, false), ...b.tokens?.light },
      dark: { ...colours({ ...(b.colour.accent ? { accent: b.colour.accent } : {}), ...b.dark, main }, b.chart, color.dark, true), ...b.tokens?.dark },
    },
    font: { heading: font(letters.heading), body: font(letters.body) },
    text: Object.fromEntries(Object.entries(text).map(([k, s]) => [k, { ...s, weight: weight(s.font, s.weight) }])) as Theme['text'],
    // What holds something is rounder than what it holds, so that the two lines run side by side.
    radius: { tag: Math.round(corner * 0.6), control: corner, button: corner, buttonLg: corner, card: corner ? corner + 4 : 0, tray: corner ? corner + 12 : 0, sheet: corner ? corner + 8 : 0 },
  };
}

/** Where a colour was changed so that it could be read, for telling whoever owns the brand. */
export function changedColours(b: Brand, t: Theme): string[] {
  const out: string[] = [];
  const say = (mode: 'light' | 'dark', was: string | undefined, now: string, what: string) => { if (was && was.toUpperCase() !== now.toUpperCase()) out.push(`${mode}: ${what} uses ${now.toUpperCase()} instead of ${was.toUpperCase()}, so that it can be read`); };
  for (const m of ['light', 'dark'] as const) {
    const c = m === 'light' ? b.colour : b.dark ?? {};
    say(m, c.main, t.color[m].action, 'the main button');
    say(m, c.accent, t.color[m].accent, 'the accent mark');
    say(m, c.accent, t.color[m].accentFill, 'the accent button');
  }
  // A very dark brand colour gives way to near-white in the dark. That is a choice someone should know about.
  if (!b.dark?.main && t.color.dark.action.toUpperCase() !== b.colour.main.toUpperCase()) out.push(`dark: the main button uses ${t.color.dark.action.toUpperCase()}, as ${b.colour.main.toUpperCase()} does not stand out there. To keep the brand in the dark, give dark.main a lighter shade of it`);
  b.chart?.forEach((x, i) => { for (const m of ['light', 'dark'] as const) say(m, x, t.color[m][`data${i + 1}` as ColorToken], `chart colour ${i + 1}`); });
  return out;
}
