import { useContext } from 'react';
import { Looks, type Appearance } from '../shared/provider.native';

export type { Appearance };
/** Auto, light or dark for the whole app. DesignSystem draws it, and remembers it if it is given a store. */
export function useAppearance(): [Appearance, (to: string) => void] {
  const looks = useContext(Looks);
  if (!looks) throw new Error('Put DesignSystem around the app before using useAppearance.');
  return [looks.appearance, looks.set];
}
