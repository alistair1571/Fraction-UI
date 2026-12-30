// The token contract. Names live here. Their values come from a brand file (brands/) and themes/vellum.ts, through tokens/brand.ts.
// The names are locked in tokens/lock.json: a brand may change any value, and never a name.
// Components may only use names from this file. Add a name here first, then its value.

export const colorTokens = {
  canvas: 'Page or screen background',
  surface: 'Cards, sheets and anything sitting on the canvas',
  sunken: 'What is pointed at, picked or still loading, and the ground behind a picture',
  soft: 'Second buttons and tags',
  line: 'Dividers and card edges',
  lineSoft: 'The edge of a tile inside a card, and of a track. Translucent',
  controlLine: 'The resting edge of a control, such as an input. Quiet on purpose, under the 3:1 guideline, so its label, hover, focus ring and error must carry it',
  ink: 'Main text and icons',
  inkMuted: 'Supporting text',
  action: 'Primary button and selected state',
  onAction: 'Text and icons on action',
  accent: 'The brand colour, on small marks: a chevron, the icon of a note. Never on words, and never the only sign of something',
  accentFill: 'The brand colour on the one button that answers an Alert. Dark enough for its words',
  onAccent: 'Words and icons on accentFill',
  positive: 'Good outcomes, as text. Never colour alone',
  negative: 'Errors, losses and destructive actions, as text. Never colour alone',
  caution: 'Warnings, as text. Never colour alone',
  positiveSoft: 'Behind words in positive, or ink',
  negativeSoft: 'Behind words in negative, or ink',
  focus: 'Keyboard focus ring. 3:1 against canvas and surface',
  tray: 'The soft frame around a card and its explanation. May be translucent',
  data1: 'The first thing in a chart: gold. Data only, always with a label. Use the five in this order, as neighbours are the easiest to tell apart',
  data2: 'The second: slate',
  data3: 'The third: clay',
  data4: 'The fourth: green. It does not mean good',
  data5: 'The fifth: plum. There is no sixth. Add the rest up as Others',
  dataRest: 'Others, and bars that are not the one being talked about',
  onData1: 'Words on data1',
  onData2: 'Words on data2',
  onData3: 'Words on data3',
  onData4: 'Words on data4',
  onData5: 'Words on data5',
  dataStep1: 'The least, where one colour goes from less to more',
  dataStep2: 'A little more',
  dataStep3: 'More again',
  dataStep4: 'The most',
} as const;

export const textTokens = {
  display: 'The headline of a page or a key moment. Once at most',
  figure: 'The number a screen or card is about',
  figureLg: 'A figure on a website: a price, or one of a few results',
  figureXl: 'The one figure a page of a website turns on. Once at most',
  title: 'Screen or page title',
  subtitle: 'A heading inside long writing, or a quote in it',
  heading: 'Card and section headlines',
  section: 'Labels for groups',
  lead: 'Long reading: an article, and the sentence under a headline',
  body: 'Sentences in an interface, and input text. 16 under a finger, or a phone zooms in on the input',
  small: 'Supporting paragraphs inside cards',
  strong: 'Row titles, field labels and emphasis',
  button: 'Button labels',
  caption: 'Supporting lines',
  micro: 'Tags and chart axes. Never under 12',
} as const;

/** Spacing is named by relationship, so the choice is about meaning and not a number. */
export const spaceTokens = {
  pair: 'A title and its own detail line',
  tight: 'A label and its control',
  related: 'Items that act together, such as two buttons',
  group: 'Items in the same group, such as cards in a list',
  inset: 'Padding inside a card',
  block: 'Between groups, and the side padding of a screen',
  section: 'Between sections',
  page: 'Between major parts of a page',
} as const;

export const radiusTokens = { tag: 'Tags, small marks and tiles inside a card', control: 'Inputs', button: 'Buttons', buttonLg: 'Large buttons', card: 'Cards', tray: 'The frame around a card', sheet: 'Dialogs and sheets' } as const;
export const sizeTokens = { controlSm: 'Compact control', controlMd: 'Default control', controlLg: 'Main action on a screen', row: 'Minimum list row height', iconSm: 'Icon beside caption text', iconMd: 'Default icon', iconLg: 'Feature icon' } as const;
export const borderTokens = { card: 'Card edge width', control: 'Input edge width', divider: 'Divider width', focus: 'Focus ring width' } as const;
export const shadowTokens = { control: 'What can be pressed or typed in and sits on white: an input, a knob, the chosen part of a segmented control', card: 'Cards. Barely there: the edge does most of it', lift: 'A card under the pointer, and anything picked up', overlay: 'What floats over the page: menus, dialogs, sheets and toasts' } as const;
/** Each is a time and a curve together, so the two cannot be mixed up. They follow Material Design 3: effects never go past the end, and what moves is a spring. */
export const motionTokens = {
  effectFast: 'Colour, edges and fading on a small control',
  effect: 'Fading something in or out',
  effectSlow: 'Fading a whole screen',
  moveFast: 'Small things that move, turn or resize: a mark, a chevron, a digit',
  move: 'Panels and lists that open, and rows that change places',
  moveSlow: 'Movement across the whole screen',
  touch: 'Things people press, pick up, choose or add. The only one with a bounce',
  enter: 'A panel that comes over the page: a dialog, a sheet, a toast',
  leave: 'The same panel going away',
  enterSmall: 'Something small that opens from a control: a menu, a tooltip',
  leaveSmall: 'The same small thing going away',
} as const;

/** Not part of the look, so not in the theme. */
export const targets = { native: 44, web: 24 } as const;
export const breakpoints = { medium: 600, wide: 960 } as const;

export type ColorToken = keyof typeof colorTokens;
export type TextToken = keyof typeof textTokens;
export type SpaceToken = keyof typeof spaceTokens;
export interface Font {
  family: string;
  fallback: string;
  /** Native loads one file per weight, so each weight has its own name. In-between weights map to the nearest file. */
  native: Record<number, string>;
  /** A file in fonts/, for a face that Google Fonts does not have. */
  file?: string;
  /** The slanted letters, drawn as such. Without them a browser leans the upright ones. */
  italic?: string;
  /** In an app, the name of the slanted letters. A phone cannot lean a font it was given. */
  nativeItalic?: string;
  /** More of the same font, for letters the first file leaves out. Each loads only when a page has one of its letters. */
  also?: { file: string; range: string; italic?: boolean }[];
}
export interface TextStyle { font: 'heading' | 'body'; size: number; line: number; weight: number; tracking?: number; caps?: boolean; /** Below 600 wide. */ compact?: { size: number; line: number; tracking?: number }; /** On a phone and wherever a finger does the pointing. An app always uses it. */ touch?: { size: number; line: number; tracking?: number } }

export interface Motion { ms: number; curve: [number, number, number, number]; spring?: { stiffness: number; damping: number } }

export interface Theme {
  name: string;
  /** What tokens cannot say. Agents read this before composing a screen. */
  character: { summary: string; signature: string; layout: string[]; motion: string[]; never: string[] };
  color: { light: Record<ColorToken, string>; dark: Record<ColorToken, string> };
  font: { heading: Font; body: Font };
  text: Record<TextToken, TextStyle>;
  space: Record<SpaceToken, number>;
  /** Spacing that changes below 600 wide. */
  spaceCompact?: Partial<Record<SpaceToken, number>>;
  radius: Record<keyof typeof radiusTokens, number>;
  size: Record<keyof typeof sizeTokens, number>;
  /** What is taller under a finger. */
  sizeTouch?: Partial<Record<keyof typeof sizeTokens, number>>;
  border: Record<keyof typeof borderTokens, number>;
  /** A box-shadow string or 'none'. The same string is output for both platforms. */
  shadow: { light: Record<keyof typeof shadowTokens, string>; dark: Record<keyof typeof shadowTokens, string> };
  /** Soft colour behind the page, as a CSS background-image, or 'none'. */
  backdrop: { light: string; dark: string };
  /** Milliseconds and a cubic bezier for each. spring is what an app uses instead: stiffness, and damping where 1 has no bounce. step is the wait between one thing and the next in a group. pressScale is how far a pressed control shrinks (1 = not at all). */
  motion: Record<keyof typeof motionTokens, Motion> & { step: number; pressScale: number };
}

/** Every valid token name, as written in specs: 'color.ink', 'space.related'. */
export const allTokens = new Set(
  Object.entries({ color: colorTokens, text: textTokens, space: spaceTokens, radius: radiusTokens, size: sizeTokens, border: borderTokens, shadow: shadowTokens, motion: motionTokens })
    .flatMap(([group, names]) => Object.keys(names).map((n) => `${group}.${n}`)),
);

/** Every name, by group. These are what a brand gives values to, and what tokens/lock.json holds. */
export const tokenNames = (): Record<string, string[]> => Object.fromEntries(Object.entries({ color: colorTokens, text: textTokens, space: spaceTokens, radius: radiusTokens, size: sizeTokens, border: borderTokens, shadow: shadowTokens, motion: motionTokens }).map(([k, v]) => [k, Object.keys(v)]));
