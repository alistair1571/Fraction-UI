import type { IconName } from '../icon/icons';

export interface LightboxProps {
  pictures: { id: string; src: string; alt: string; width: number; height: number; caption?: string; large?: string }[];
  open: string | null;
  onOpen: (id: string | null) => void;
  actions?: { label: string; icon: IconName; onPress: (id: string) => void }[];
}
/** How far a picture has to be pulled down to close it, and swiped to go on. */
export const pull = 90;
export const swipe = 60;
/** How long the controls stay with nobody moving, in milliseconds. */
export const restFor = 3000;
/** Closer is the full size of the file, but always worth the press and never lost in it. */
export const closest = (file: number, shown: number) => Math.max(2, Math.min(5, file / (shown || 1)));
/** What is read as another picture comes. */
export const saidOf = (alt: string, at: number, count: number) => (count > 1 ? `${alt}. ${at + 1} of ${count}` : alt);
