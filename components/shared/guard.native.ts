import { useEffect, useRef } from 'react';
import { BackHandler, DeviceEventEmitter, Platform } from 'react-native';

const asks: ((go: () => void) => void)[] = [];

/** Goes on, unless something on the screen has to be asked about first. */
export function leave(go: () => void) { const ask = asks.at(-1); if (ask) ask(go); else go(); }

/**
 * While on, going somewhere through DesignSystem asks first, and so does the back button of an Android phone.
 * A swipe back belongs to the app's own navigator, which has to be told not to allow it.
 */
export function useGuard(on: boolean, ask: (go: () => void) => void) {
  const now = useRef(ask);
  useEffect(() => { now.current = ask; });
  useEffect(() => {
    if (!on) return;
    let free = false;
    const one = (go: () => void) => now.current(go);
    asks.push(one);
    const back = Platform.OS !== 'android' ? undefined : BackHandler.addEventListener('hardwareBackPress', () => {
      if (free) return false;
      now.current(() => { free = true; DeviceEventEmitter.emit('hardwareBackPress'); });
      return true;
    });
    return () => { asks.splice(asks.indexOf(one), 1); back?.remove(); };
  }, [on]);
}
