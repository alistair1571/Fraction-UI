import { vellum as worn } from '../themes/vellum.ts';
import type { Theme } from '../tokens/contract.ts';

/** The look of the documentation pages, as it was agreed on 23 Dec 2026. It is not what the components wear, and a brand does not change it. */
export const look: Theme = {
  name: 'vellum',
  character: worn.character,
  color: {
    light: { ...worn.color.light, canvas: '#FFFFFF', surface: '#FFFFFF', sunken: '#F5F5F4', line: '#E7E5E4', controlLine: '#E7E5E4', ink: '#0C0A09', inkMuted: '#736D68', action: '#1C1917', onAction: '#FAFAF9', positive: '#047857', negative: '#991B1B', caution: '#826235', focus: '#0C0A09', tray: '#F5F5F466', data1: '#A18231', data2: '#3F5298', data3: '#99482F', data4: '#2F9474', data5: '#7A3860', dataRest: '#A8A29E', onData1: '#0C0A09', onData2: '#FAFAF9', onData3: '#FAFAF9', onData4: '#0C0A09', onData5: '#FAFAF9', dataStep1: '#93A5DE', dataStep2: '#6B7FC2', dataStep3: '#475BA1', dataStep4: '#2A386E' },
    dark: { ...worn.color.dark, canvas: '#000000', surface: '#000000', sunken: '#292524', line: '#292524', controlLine: '#44403C', ink: '#FAFAF9', inkMuted: '#A8A29E', action: '#CEBC83', onAction: '#2C2926', positive: '#34D399', negative: '#FCA5A5', caution: '#E0A96D', focus: '#CEBC83', tray: '#29252466', data1: '#B69439', data2: '#6B82CC', data3: '#9F4E35', data4: '#2FA27F', data5: '#934E77', dataRest: '#78716C', onData1: '#0C0A09', onData2: '#0C0A09', onData3: '#FAFAF9', onData4: '#0C0A09', onData5: '#FAFAF9', dataStep1: '#374573', dataStep2: '#4F62A2', dataStep3: '#7389CC', dataStep4: '#ABBCEF' },
  },
  font: {
    heading: { family: 'Geist Serif', fallback: 'Georgia, serif', native: { 400: 'GeistSerif_400Regular' }, file: 'GeistSerif-Regular.woff2' },
    body: { family: 'Geist', fallback: '"Helvetica Neue", Arial, sans-serif', native: { 400: 'Geist_400Regular', 475: 'Geist_500Medium', 560: 'Geist_600SemiBold' }, file: 'Geist-Variable.woff2', italic: 'Geist-Italic-Variable.woff2' },
  },
  text: {
    display: { font: 'heading', size: 56, line: 56, weight: 400, tracking: -1.12, compact: { size: 34, line: 36, tracking: -0.68 } },
    figure: { font: 'body', size: 24, line: 32, weight: 560, tracking: -0.6 },
    figureLg: { font: 'body', size: 40, line: 48, weight: 560, tracking: -1.4, compact: { size: 28, line: 34, tracking: -0.98 } },
    figureXl: { font: 'body', size: 72, line: 72, weight: 560, tracking: -3.24, compact: { size: 44, line: 46, tracking: -1.98 } },
    title: { font: 'heading', size: 44, line: 40, weight: 400, tracking: -0.66, compact: { size: 28, line: 31, tracking: -0.42 } },
    subtitle: { font: 'heading', size: 28, line: 31, weight: 400, tracking: -0.42 },
    heading: { font: 'body', size: 16, line: 24, weight: 560, tracking: -0.4 },
    section: { font: 'body', size: 14, line: 20, weight: 560 },
    lead: { font: 'body', size: 17, line: 27, weight: 400 },
    body: { font: 'body', size: 16, line: 24, weight: 400 },
    small: { font: 'body', size: 14, line: 23, weight: 400 },
    strong: { font: 'body', size: 14, line: 20, weight: 475 },
    button: { font: 'body', size: 14, line: 20, weight: 475 },
    caption: { font: 'body', size: 12, line: 16, weight: 400 },
    micro: { font: 'body', size: 12, line: 16, weight: 475 },
  },
  space: { pair: 2, tight: 6, related: 8, group: 12, inset: 20, block: 20, section: 48, page: 96 },
  spaceCompact: { section: 40, page: 64 },
  radius: { tag: 4, control: 10, button: 6, buttonLg: 10, card: 12, tray: 16, sheet: 18 },
  size: { controlSm: 32, controlMd: 36, controlLg: 40, row: 48, iconSm: 14, iconMd: 16, iconLg: 24 },
  border: { card: 1, control: 1, divider: 1, focus: 2 },
  shadow: {
    light: { control: 'none', lift: 'none', card: '0px 1px 2px -1px #0000000F, 0px 2px 6px -2px #0000000D', overlay: '0px 40px 70px -24px #2D292659, 0px 10px 24px 0px #2D292614' },
    dark: { control: 'none', lift: 'none', card: '0px 1px 2px -1px #00000066, 0px 2px 8px -2px #00000059', overlay: '0px 40px 70px -24px #000000CC, 0px 10px 24px 0px #00000080' },
  },
  backdrop: {
    light: 'radial-gradient(58% 52% at 6% 4%, #7090A757, #7090A700 72%), radial-gradient(52% 50% at 96% 12%, #CEBC835C, #CEBC8300 72%), radial-gradient(42% 44% at 100% 58%, #C5986D2B, #C5986D00 72%), radial-gradient(64% 54% at 68% 100%, #C5986D3D, #C5986D00 74%), radial-gradient(50% 46% at 0% 88%, #7090A741, #7090A700 72%)',
    dark: 'radial-gradient(58% 52% at 6% 4%, #7090A74D, #7090A700 72%), radial-gradient(52% 50% at 96% 12%, #CEBC8329, #CEBC8300 72%), radial-gradient(64% 54% at 68% 100%, #C5986D33, #C5986D00 74%)',
  },
  motion: worn.motion,
};
