import type { IconName } from '../icon/icons';
import type { Size } from '../shared/types';

export type ButtonProps = {
  label: string;
  about?: string;
  variant?: 'primary' | 'secondary' | 'quiet' | 'danger';
  size?: Size;
  icon?: IconName;
  loading?: boolean;
  doneLabel?: string;
  celebrate?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
} & (
  | ({ onPress: OnPress; href?: never; submit?: false } & ({ confirm?: undefined; question?: undefined } | { confirm: 'ask' | 'hold' | 'slide'; question: string }))
  | { href: string; onPress?: never; submit?: false; confirm?: undefined; question?: undefined }
  | { submit: true; onPress?: OnPress; href?: never; confirm?: undefined; question?: undefined }
);

/** A promise tells the Button when it is over. Only true means that it worked. */
export type OnPress = (() => void) | (() => Promise<boolean | void>);
/** How long doneLabel stays, in milliseconds. */
export const doneFor = 2000;
/** How long a Button is held, how long it says Keep holding, and how long a question waits. In milliseconds. */
export const holdFor = 1000;
export const keepFor = 2000;
export const askFor = 8000;
/** The marks that fly out: the way each goes, where it leaves the edge, how far it gets and how long it takes. roll gives a number from 0 to 1. */
export const marks = 16;
export function burst(wide: number, high: number, roll: () => number) {
  return Array.from({ length: marks }, (_, i) => {
    const turn = (i / marks) * Math.PI * 2 + 0.2 * (roll() - 0.5), across = Math.cos(turn), down = Math.sin(turn), far = 26 + roll() * 24;
    return { kind: i % 3, turn, from: { x: (wide / 2) * Math.sign(across) * Math.min(1, Math.abs(across) * 1.35), y: (high / 2) * down }, by: { x: across * far, y: down * far }, ms: 620 + roll() * 180 };
  });
}
/** How far along a slide counts as all the way. */
export const slidTo = 0.92;
/** The answer to the question. Hold to close the account becomes Close the account. */
export const answerOf = (label: string) => label.replace(/^(press and hold|hold|slide|swipe) to /i, '').replace(/^\p{L}/u, (c) => c.toUpperCase());
export type Confirming = Extract<ButtonProps, { confirm: 'ask' | 'hold' | 'slide' }>;
