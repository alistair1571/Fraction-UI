import type { TextStyle } from 'react-native';
import type { Gap, Size, TextKind, Tone } from './types';

export type ColorName = 'canvas' | 'surface' | 'sunken' | 'line' | 'controlLine' | 'ink' | 'inkMuted' | 'action' | 'onAction' | 'accent' | 'accentFill' | 'onAccent' | 'positiveSoft' | 'negativeSoft' | 'soft' | 'lineSoft' | 'positive' | 'negative' | 'caution' | 'focus' | 'tray' | 'data1' | 'data2' | 'data3' | 'data4' | 'data5' | 'dataRest' | 'onData1' | 'onData2' | 'onData3' | 'onData4' | 'onData5' | 'dataStep1' | 'dataStep2' | 'dataStep3' | 'dataStep4';
type Space = Gap | 'inset';
interface Type { readonly fontFamily: string; readonly fontSize: number; readonly lineHeight: number; readonly letterSpacing?: number; readonly textTransform?: 'uppercase'; readonly compact?: { readonly fontSize: number; readonly lineHeight: number; readonly letterSpacing?: number } }
type Mode<T> = { readonly light: T; readonly dark: T };

/** The time of a motion token in milliseconds, and its curve. */
interface Curve { readonly ms: number; readonly curve: readonly [number, number, number, number] }
/** The shape of dist/vellum.native.ts. */
export interface NativeTheme {
  readonly name: string;
  readonly color: Mode<Readonly<Record<ColorName, string>>>;
  readonly shadow: Mode<{ readonly control: string; readonly card: string; readonly lift: string; readonly overlay: string }>;
  readonly text: Readonly<Record<TextKind | 'button', Type>>;
  /** The font of slanted words. Without it a phone is asked to lean the upright one. */
  readonly italic?: string;
  readonly space: Readonly<Record<Space, number>>;
  readonly spaceCompact?: Readonly<Partial<Record<Space, number>>>;
  readonly backdrop: Mode<string>;
  readonly radius: Readonly<Record<'tag' | 'control' | 'button' | 'buttonLg' | 'card' | 'tray' | 'sheet', number>>;
  readonly size: Readonly<Record<'controlSm' | 'controlMd' | 'controlLg' | 'row' | 'iconSm' | 'iconMd' | 'iconLg', number>>;
  readonly border: Readonly<Record<'card' | 'control' | 'divider' | 'focus', number>>;
  readonly motion: { readonly [K in 'effectFast' | 'effect' | 'effectSlow' | 'enter' | 'leave' | 'enterSmall' | 'leaveSmall']: Curve } & { readonly [K in 'moveFast' | 'move' | 'moveSlow' | 'touch']: Curve & { readonly spring: { readonly stiffness: number; readonly damping: number } } } & { readonly step: number; readonly pressScale: number };
  readonly target: number;
  readonly breakpoints: { readonly medium: number; readonly wide: number };
}

/** A theme worked out for this screen: one mode, one width. */
export interface Tokens extends Pick<NativeTheme, 'name' | 'italic' | 'radius' | 'size' | 'border' | 'motion' | 'target' | 'breakpoints'> {
  color: Readonly<Record<ColorName, string>>;
  shadow: { readonly control: string; readonly card: string; readonly lift: string; readonly overlay: string };
  text: Record<TextKind | 'button', TextStyle>;
  space: Record<Space, number>;
  backdrop: string;
  width: number;
  /** System text size, where 1 is standard. */
  fontScale: number;
  reducedMotion: boolean;
}

export function resolve(t: NativeTheme, dark: boolean, width: number, fontScale: number, reducedMotion: boolean): Tokens {
  const mode = dark ? 'dark' : 'light';
  const small = width < t.breakpoints.medium;
  const text = Object.fromEntries(Object.entries(t.text).map(([k, { compact, ...s }]) => [k, small && compact ? { ...s, ...compact } : s])) as Tokens['text'];
  return { name: t.name, ...(t.italic ? { italic: t.italic } : {}), radius: t.radius, size: t.size, border: t.border, motion: t.motion, target: t.target, breakpoints: t.breakpoints, color: t.color[mode], shadow: t.shadow[mode], backdrop: t.backdrop[mode], text, space: { ...t.space, ...(small ? t.spaceCompact : {}) }, width, fontScale, reducedMotion };
}

/** Slanted words inside a line. */
export const slanted = (t: Tokens): TextStyle => (t.italic ? { fontFamily: t.italic } : { fontStyle: 'italic' });
export const toneColor = (t: Tokens, tone: Tone) => t.color[tone === 'default' ? 'ink' : tone === 'muted' ? 'inkMuted' : tone];
export const controlSize = (t: Tokens, size: Size) => t.size[size === 'sm' ? 'controlSm' : size === 'md' ? 'controlMd' : 'controlLg'];
/** Extends the touch area of a small control to the minimum. */
export const hitSlop = (t: Tokens, height: number) => Math.max(0, Math.ceil((t.target - height) / 2));
/** One colour over another, by a share from 0 to 1. Both are #rrggbb. */
export const mixed = (over: string, under: string, part: number) => `#${[1, 3, 5].map((i) => { const at = (c: string) => parseInt(c.slice(i, i + 2), 16); return Math.round(at(over) * part + at(under) * (1 - part)).toString(16).padStart(2, '0'); }).join('')}`;
