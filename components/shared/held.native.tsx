import { createContext, useContext, useEffect, useRef } from 'react';
import type { GestureResponderEvent } from 'react-native';

type Slot = { current: (() => void) | undefined };
/** Lets a Menu inside a row or card open when any part of that row or card is held down. */
export const Held = createContext<Slot | null>(null);

/** For the Menu. */
export function useOpenWhenHeld(open: (() => void) | undefined) {
  const slot = useContext(Held);
  useEffect(() => {
    if (!slot || !open) return;
    slot.current = open;
    return () => { slot.current = undefined; };
  });
}

/** For the row or card. Buttons inside it are asked first, so holding one of those does nothing here. */
export function useHold() {
  const slot = useRef<(() => void) | undefined>(undefined);
  const press = useRef<{ timer: ReturnType<typeof setTimeout>; x: number; y: number }>(undefined);
  const end = () => clearTimeout(press.current?.timer);
  useEffect(() => end, []);
  return {
    slot,
    handlers: {
      onStartShouldSetResponder: () => !!slot.current,
      onResponderGrant: ({ nativeEvent: e }: GestureResponderEvent) => { press.current = { x: e.pageX, y: e.pageY, timer: setTimeout(() => slot.current?.(), 500) }; },
      onResponderMove: ({ nativeEvent: e }: GestureResponderEvent) => { const p = press.current; if (p && Math.hypot(e.pageX - p.x, e.pageY - p.y) > 10) end(); },
      onResponderRelease: end,
      onResponderTerminate: end,
    },
  };
}
