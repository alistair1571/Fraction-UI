import type { ReactNode } from 'react';

export interface CarouselProps {
  label: string;
  children: ReactNode;
  show?: 'several' | 'one' | 'covers';
  title?: string;
  seeAll?: { label: string; href: string };
  level?: 2 | 3 | 4;
  onShown?: (index: number) => void;
  loading?: boolean;
}
/** 4 to 6 of 12. */
export const placeOf = (first: number, last: number, count: number) => `${first === last ? first + 1 : `${first + 1} to ${last + 1}`} of ${count}`;
/** Where a cover stands, so many places from the middle. x is in widths of a cover. Half way between two places it is half way round. */
export function coverAt(d: number, flat = false) {
  const near = Math.min(1, Math.max(-1, d)), out = Math.abs(near), opacity = Math.min(1, Math.max(0, 4.4 - Math.abs(d)));
  return flat ? { x: d * 0.75, z: 0, turn: 0, scale: 1 - 0.2 * out, opacity } : { x: near * 0.62 + (d - near) * 0.3, z: -110 * out, turn: -56 * near, scale: 1, opacity };
}
/** The one that faces you at first. */
export const coverFirst = (count: number) => Math.min(3, Math.max(0, Math.floor((count - 1) / 2)));
/** What a cover is called, from what it was given. */
export function calledOf(thing: ReactNode): string | undefined {
  const p = typeof thing === 'object' && thing && 'props' in thing ? (thing.props as Record<string, unknown>) : {};
  return [p.name, p.title, p.label, p.alt].find((x): x is string => typeof x === 'string');
}
/** How much of one thing shows at each width: the edge of the next always does. */
export const fits = (wide: number, show: 'several' | 'one') => (show === 'one' ? 1.2 : wide < 480 ? 1.4 : wide < 760 ? 2.4 : wide < 1080 ? 3.4 : 4.4);
