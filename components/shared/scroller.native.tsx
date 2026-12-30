import { createContext, type ComponentRef, type ReactNode } from 'react';
import type { Animated, View } from 'react-native';

/** What a ScrollArea that fills the screen offers to what it holds: how far it has scrolled, a place over its top and one under it, and a way to scroll to something. */
export const Scroller = createContext<{ at: Animated.Value; setTop: (what: ReactNode) => void; setFoot: (what: ReactNode) => void; /** Scrolls until this is in view. */ reach: (el: ComponentRef<typeof View>) => void } | null>(null);
