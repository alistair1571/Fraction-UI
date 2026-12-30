import { useRef } from 'react';
import { PanResponder, type GestureResponderEvent, type PanResponderGestureState } from 'react-native';

type Does = (e: GestureResponderEvent, g: PanResponderGestureState) => void;
export interface Pan { /** At the first touch. Without it, only once the finger moves. */ starts?: boolean; /** Whether this movement is for us. */ takes?: (g: PanResponderGestureState, e: GestureResponderEvent) => boolean; /** Nothing else may take it over. */ keeps?: () => boolean; down?: Does; move?: Does; up?: Does; cancel?: () => void }
/** A finger on something. The responder is made once, and always calls the newest of these. */
export function usePan(pan: Pan) {
  const latest = useRef(pan);
  latest.current = pan;
  return useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => !!latest.current.starts,
    onMoveShouldSetPanResponder: (e, g) => latest.current.takes?.(g, e) ?? false,
    onPanResponderTerminationRequest: () => !latest.current.keeps?.(),
    onPanResponderGrant: (e, g) => latest.current.down?.(e, g),
    onPanResponderMove: (e, g) => latest.current.move?.(e, g),
    onPanResponderRelease: (e, g) => latest.current.up?.(e, g),
    onPanResponderTerminate: () => latest.current.cancel?.(),
  })).current.panHandlers;
}
/** Mostly to the side. */
export const sideways = (g: { dx: number; dy: number }) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy);
