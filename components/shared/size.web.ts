import { createContext, useContext, useSyncExternalStore } from 'react';

/** The window something is drawn in, when that is not the page's own, such as a frame inside it. */
export const DrawnIn = createContext<Window | undefined>(undefined);

/** Whether the window is narrower than this. A server cannot know, so it draws the wide one. */
export function useNarrow(under = 600): boolean {
  const own = useContext(DrawnIn);
  const query = `(max-width: ${under - 0.02}px)`;
  const ask = () => (own ?? window).matchMedia?.(query);
  return useSyncExternalStore((tell) => { const m = ask(); m?.addEventListener('change', tell); return () => m?.removeEventListener('change', tell); }, () => ask()?.matches ?? false, () => false);
}
