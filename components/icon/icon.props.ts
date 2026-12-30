import type { Size, Tone } from '../shared/types';
import type { IconName } from './icons';

export interface IconProps {
  name: IconName;
  size?: Size;
  tone?: Tone;
  label?: string;
}
