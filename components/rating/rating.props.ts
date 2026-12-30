export type Five = [number, number, number, number, number];
export interface RatingProps {
  label: string;
  value: number | null;
  onChange?: (value: number | null) => void;
  words?: [string, string, string, string, string];
  count?: number;
  href?: string;
  spread?: Five;
  disabled?: boolean;
}
export const meanings: NonNullable<RatingProps['words']> = ['Poor', 'Not great', 'Fine', 'Good', 'Excellent'];
/** Under this many people there is no average. */
export const enough = 5;
export const reviews = (n: number) => `${n.toLocaleString('en-GB')} ${n === 1 ? 'review' : 'reviews'}`;
export const starName = (n: number, word: string) => `${n} ${n === 1 ? 'star' : 'stars'}, ${word}`;
/** The average as it is written, or nothing when too few people gave one. Never rounded up. */
export const averageOf = (value: number | null, count = 0) => (value === null || count < enough ? undefined : (Math.floor(value * 10 + 1e-6) / 10).toFixed(1));
/** How much of a star is filled, from 0 to 1. */
export const part = (value: number, star: number) => Math.max(0, Math.min(1, value - star));
