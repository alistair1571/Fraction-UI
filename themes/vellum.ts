import vellumBrand from '../brands/vellum.json' with { type: 'json' };
import { themeFrom, type Brand, type Foundation } from '../tokens/brand.ts';
import type { Theme } from '../tokens/contract.ts';

/**
 * The style, and the only one. This part is the same for every brand: sizes, spacing, movement and how a screen is composed.
 * What a brand chooses (its colours, fonts and corner) is in brands/, and tokens/brand.ts works out the rest from it.
 * The look of the components follows our own examples in Figma (27 Dec 2026).
 * The chart colours are our own (agreed 24 Dec 2026).
 */
export const foundation: Foundation = {
  name: 'vellum',
  character: {
    summary: 'Quiet, exact and expensive. An editorial serif speaks, a small precise sans does the work, and black, sand and one clay colour do the rest.',
    signature: 'One large serif sentence on white, with faint slate and gold light at the edges of the page, beside real product data in small sizes.',
    layout: [
      'Serif for sentences only: display and title. Numbers, labels and card titles are always sans.',
      'Jump from very large to very small. A 56 headline sits with 14 and 12, with little in between.',
      'Three greys of importance and no more in one block: a medium line in ink, a regular line in muted, and one thing to press.',
      'Keep to 4, 8, 12, 16 and 24. Things that belong together are 2 to 8 apart, and what holds them has 16 inside.',
      'Let the product be the picture. Show a real panel with real figures instead of an illustration or icon.',
      'On marketing pages, frame each card in a Tray with its explanation underneath.',
      'Join related figures in one strip split by hairlines, not in separate cards.',
      'Leave 96 (`page`) between sections of a marketing page and 40 (`section`) between groups in an app. Inside a group, 8 to 12.',
    ],
    motion: [
      'Everything answers. A press, a hover, a choice and a result each show that they landed.',
      'Two kinds of motion. Colour and fading use an effect token and never go past the end. What moves, turns or resizes uses a move token.',
      'Only touch bounces: a press, a knob, a tick, a tag. Panels, pages and text settle without one.',
      'Size sets the time. A small control uses the Fast token, a panel the plain one, and only the whole screen the Slow one.',
      'Coming takes longer than going. Enter slows into place, and leave speeds away.',
      'Things open along one line, away from what opened them: a menu unrolls down from its button, a toast up from the bottom. They do not zoom.',
      'Sheets and drawers slide from their edge and never fade on the way.',
      'Things of the same rank, such as tabs, weeks and months, slide side by side as one and do not fade. A step deeper slides a little and fades. A main section of the app only fades.',
      'One mark that travels beats two that blink. A highlight, a chosen day or a selected card glides to its new place.',
      'Fade the old out before the new comes in. Two half-clear things on top of each other look like a mistake.',
      'With reduced motion nothing slides, grows or bounces. A short fade still shows what changed.',
      'Motion never makes anyone wait. A control can be used while it is still moving.',
      'The components bring this with them. On a page, add none that does not explain a change.',
    ],
    never: [
      'Motion for its own sake: things that drift, pulse or fade in as people scroll. Only something that is loading may pulse.',
      'A chart colour on text, buttons or decoration. They belong to charts.',
      'The accent on words, or on more than one button of a screen. It marks small things.',
      'Weights of 600 or more. Words are light or regular, and only titles and figures are medium.',
      'Serif numbers, or serif below 28.',
      'A shadow that can be seen as a shadow. A card has a hair of one under its edge. Only what floats over the page has more.',
      'Icons in coloured tiles.',
      'The colour wash behind working app screens. It is for marketing pages.',
    ],
  },
  // Where a brand gives no colour of its own, and the status and chart colours, which most brands leave alone.
  color: {
    light: { canvas: '#FBFAF8', surface: '#FFFFFF', ink: '#000000', positive: '#047857', negative: '#991B1B', caution: '#826235', positiveSoft: '#BFF8DA', negativeSoft: '#FECDC0', data1: '#A18231', data2: '#3F5298', data3: '#99482F', data4: '#2F9474', data5: '#7A3860', dataRest: '#A8A29E', onData1: '#0C0A09', onData2: '#FAFAF9', onData3: '#FAFAF9', onData4: '#0C0A09', onData5: '#FAFAF9', dataStep1: '#93A5DE', dataStep2: '#6B7FC2', dataStep3: '#475BA1', dataStep4: '#2A386E' },
    dark: { canvas: '#000000', surface: '#000000', ink: '#FAFAF9', positive: '#34D399', negative: '#FCA5A5', caution: '#E0A96D', positiveSoft: '#0F3D2C', negativeSoft: '#4A1F1A', data1: '#B69439', data2: '#6B82CC', data3: '#9F4E35', data4: '#2FA27F', data5: '#934E77', dataRest: '#78716C', onData1: '#0C0A09', onData2: '#0C0A09', onData3: '#FAFAF9', onData4: '#0C0A09', onData5: '#FAFAF9', dataStep1: '#374573', dataStep2: '#4F62A2', dataStep3: '#7389CC', dataStep4: '#ABBCEF' },
  },
  fonts: vellumBrand.fonts,
  // Small and exact under a pointer, a step larger under a finger. Large text is drawn closer together, or it falls apart.
  text: {
    display: { font: 'heading', size: 56, line: 56, weight: 'regular', tracking: -1.12, compact: { size: 36, line: 38, tracking: -0.72 } },
    figure: { font: 'body', size: 24, line: 30, weight: 'strong', tracking: -0.6 },
    figureLg: { font: 'body', size: 40, line: 44, weight: 'strong', tracking: -1.4, compact: { size: 30, line: 34, tracking: -0.96 } },
    figureXl: { font: 'body', size: 72, line: 72, weight: 'strong', tracking: -3.2, compact: { size: 48, line: 48, tracking: -1.92 } },
    title: { font: 'heading', size: 40, line: 42, weight: 'regular', tracking: -0.6, compact: { size: 28, line: 32, tracking: -0.42 } },
    subtitle: { font: 'heading', size: 28, line: 34, weight: 'regular', tracking: -0.42 },
    heading: { font: 'body', size: 16, line: 22, weight: 'strong', tracking: -0.2, touch: { size: 17, line: 22, tracking: -0.24 } },
    section: { font: 'body', size: 14, line: 20, weight: 'strong', tracking: -0.08, touch: { size: 15, line: 20, tracking: -0.1 } },
    lead: { font: 'body', size: 17, line: 27, weight: 'light', tracking: -0.1 },
    body: { font: 'body', size: 14, line: 22, weight: 'light', touch: { size: 16, line: 24 } },
    small: { font: 'body', size: 14, line: 20, weight: 'light', touch: { size: 15, line: 22 } },
    strong: { font: 'body', size: 14, line: 20, weight: 'regular', tracking: -0.08, touch: { size: 15, line: 20, tracking: -0.1 } },
    button: { font: 'body', size: 14, line: 20, weight: 'regular', tracking: -0.08, touch: { size: 15, line: 20, tracking: -0.1 } },
    caption: { font: 'body', size: 13, line: 18, weight: 'light' },
    micro: { font: 'body', size: 12, line: 16, weight: 'light' },
  },
  // Steps of 4 from related upwards, so that every edge finds another to line up with.
  space: { pair: 2, tight: 4, related: 8, group: 12, inset: 16, block: 24, section: 40, page: 96 },
  spaceCompact: { section: 32, page: 64 },
  size: { controlSm: 28, controlMd: 32, controlLg: 36, row: 44, iconSm: 14, iconMd: 16, iconLg: 24 },
  sizeTouch: { controlSm: 36, controlMd: 40, controlLg: 44, row: 52 },
  border: { card: 1, control: 1, divider: 1, focus: 2 },
  // Light from above, in layers: one close and sharp, one far and soft. No layer can be seen by itself.
  shadow: {
    light: {
      control: '0px 1px 2px 0px #0000000A', card: '0px 1px 1px -1px #00000014, 0px 1px 3px 0px #0000000A',
      lift: '0px 1px 1px -1px #00000014, 0px 2px 4px 0px #0000000A, 0px 12px 24px -12px #0000001F',
      overlay: '0px 1px 2px 0px #0000000A, 0px 4px 12px -2px #0000000F, 0px 16px 40px -8px #0000001F',
    },
    dark: {
      control: '0px 1px 2px 0px #00000066', card: '0px 1px 2px 0px #00000066',
      lift: 'inset 0px 1px 0px 0px #FFFFFF12, 0px 1px 2px 0px #00000066, 0px 12px 24px -12px #000000B3',
      overlay: 'inset 0px 1px 0px 0px #FFFFFF12, 0px 1px 2px 0px #00000066, 0px 4px 12px -2px #00000080, 0px 16px 40px -8px #000000CC',
    },
  },
  backdrop: {
    light: 'radial-gradient(58% 52% at 6% 4%, #7090A757, #7090A700 72%), radial-gradient(52% 50% at 96% 12%, #CEBC835C, #CEBC8300 72%), radial-gradient(42% 44% at 100% 58%, #C5986D2B, #C5986D00 72%), radial-gradient(64% 54% at 68% 100%, #C5986D3D, #C5986D00 74%), radial-gradient(50% 46% at 0% 88%, #7090A741, #7090A700 72%)',
    dark: 'radial-gradient(58% 52% at 6% 4%, #7090A74D, #7090A700 72%), radial-gradient(52% 50% at 96% 12%, #CEBC8329, #CEBC8300 72%), radial-gradient(64% 54% at 68% 100%, #C5986D33, #C5986D00 74%)',
  },
  // Material Design 3's split between fading and moving, with one curve for all that moves: away at once, then a long, soft landing.
  // What someone waits for is under a quarter of a second. Leaving is quicker than arriving.
  motion: {
    effectFast: { ms: 140, curve: [0.3, 0, 0.3, 1] }, effect: { ms: 200, curve: [0.3, 0, 0.3, 1] }, effectSlow: { ms: 300, curve: [0.3, 0, 0.3, 1] },
    moveFast: { ms: 240, curve: [0.2, 0.9, 0.25, 1], spring: { stiffness: 1100, damping: 1 } },
    move: { ms: 340, curve: [0.2, 0.9, 0.25, 1], spring: { stiffness: 560, damping: 1 } },
    moveSlow: { ms: 480, curve: [0.2, 0.9, 0.25, 1], spring: { stiffness: 280, damping: 1 } },
    touch: { ms: 300, curve: [0.3, 1.36, 0.4, 1], spring: { stiffness: 900, damping: 0.72 } },
    enter: { ms: 320, curve: [0.2, 0.9, 0.25, 1] }, leave: { ms: 180, curve: [0.4, 0, 0.9, 0.6] },
    enterSmall: { ms: 200, curve: [0.2, 0.9, 0.25, 1] }, leaveSmall: { ms: 130, curve: [0.4, 0, 0.9, 0.6] },
    step: 40, pressScale: 0.975,
  },
};

export const vellum: Theme = themeFrom(vellumBrand satisfies Brand, foundation);
