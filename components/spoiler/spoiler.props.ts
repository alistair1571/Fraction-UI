import type { ReactNode } from 'react';

export interface SpoilerProps {
  children: ReactNode;
  about: string;
  block?: boolean;
  shown?: boolean;
  onShown?: (shown: boolean) => void;
}
/** What the button is called: How the film ends becomes Show how the film ends. */
export const nameOf = (about: string, shown: boolean) => `${shown ? 'Hide' : 'Show'} ${about.charAt(0).toLowerCase()}${about.slice(1)}`;
export interface Speck { x: number; y: number; size: number; dark: number; late: number }
export interface Patch { x: number; y: number; w: number; h: number }
/** Dust over each patch: the lines of some words, or one large area. The same every time. */
export function dustOver(patches: readonly Patch[], block: boolean, chance: () => number, thin = 1): Speck[] {
  return patches.flatMap(({ x, y, w, h }) => Array.from({ length: Math.round((w * h) / (block ? 5.5 : 2.6) / thin) }, () => ({ x: x + chance() * w, y: y + (block ? 0 : 2) + chance() * (h - (block ? 0 : 4)), size: 0.5 + chance() * 0.8, dark: 0.35 + chance() * 0.65, late: chance() })));
}
/** How long it takes to blow away and to gather again, in milliseconds. */
export const blows = (block: boolean) => (block ? 750 : 560);
export const gathers = 300;
