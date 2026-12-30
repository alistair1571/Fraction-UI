import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Linking, StyleSheet, useColorScheme, useWindowDimensions, type ViewStyle } from 'react-native';
import { leave } from './guard.native';
import type { Pick } from './picked';
import { resolve, type NativeTheme, type Tokens } from './theme.native';

/** What a card would like to take along. A navigator that can carry a picture across uses it, and others leave it. */
export interface Carried { picture?: string; title: string }
interface Value { tokens: Tokens; dark: Tokens; go: (href: string, carried?: Carried) => void; /** Goes on without asking, for where nothing is lost. */ pass: (href: string) => void; copy: (text: string) => Promise<unknown>; pick: Pick; tap: () => void; store: Store | undefined }
const Context = createContext<Value | null>(null);
/** The one place above the app, which Toast uses. offset is the height of a bar at the bottom of the screen. */
export const Above = createContext<{ show: (what: ReactNode) => void; offset: number } | null>(null);

export type Appearance = 'auto' | 'light' | 'dark';
/** What useAppearance reads and sets. */
export const Looks = createContext<{ appearance: Appearance; set: (to: string) => void } | null>(null);
/** Where the choice of light or dark is kept. React Native leaves that to a package, and both ways of doing it fit. */
export interface Store { get: (key: string) => string | null | undefined | Promise<string | null | undefined>; set: (key: string, value: string) => unknown }
const appearanceKey = 'ds-appearance';
const known = (x: unknown): Appearance => (x === 'light' || x === 'dark' ? x : 'auto');

/** The last colours, over the new ones, fading. */
function Fading({ color, ms }: { color: string; ms: number }) {
  const at = useRef(new Animated.Value(1)).current;
  useEffect(() => { Animated.timing(at, { toValue: 0, duration: ms, useNativeDriver: true }).start(); }, [at, ms]);
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: color, opacity: at }]} />;
}

/** Goes once around the app. mode fixes light or dark. Leave it out to follow the phone, or what useAppearance was given. store keeps that between visits. navigate is your router's push function. copy puts text on the clipboard, which React Native leaves to a package. pick opens the phone's files or pictures, in the same way. tap is a small knock in the hand, as something passes its place, and needs a package too. Without it there is none. toastOffset is the height of a tab bar, if there is one. */
export function DesignSystem({ theme, mode, navigate, copy, pick, tap, store, toastOffset = 0, children }: { theme: NativeTheme; mode?: 'light' | 'dark'; navigate?: (href: string, carried?: Carried) => void; copy?: (text: string) => unknown; pick?: Pick; tap?: () => unknown; store?: Store; toastOffset?: number; children: ReactNode }) {
  const scheme = useColorScheme();
  const { width, fontScale } = useWindowDimensions();
  const [reducedMotion, setReduced] = useState(false);
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((on) => { if (live) setReduced(on); });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => { live = false; sub?.remove(); };
  }, []);
  // A store that answers at once is right from the first draw.
  const [first] = useState(() => store?.get(appearanceKey));
  const [appearance, setAppearance] = useState<Appearance>(() => known(first));
  const [last, setLast] = useState<{ color: string; id: number }>();
  useEffect(() => { let live = true; if (first instanceof Promise) void first.then((x) => { if (live) setAppearance(known(x)); }); return () => { live = false; }; }, [first]);
  const dark = (mode ?? (appearance === 'auto' ? scheme : appearance)) === 'dark';
  const looks = useMemo(() => ({
    appearance,
    set: (to: string) => {
      setLast((was) => ({ color: theme.color[dark ? 'dark' : 'light'].canvas, id: (was?.id ?? 0) + 1 }));
      setAppearance(known(to));
      void store?.set(appearanceKey, known(to));
    },
  }), [appearance, dark, theme, store]);
  const value = useMemo<Value>(() => ({
    tokens: resolve(theme, dark, width, fontScale, reducedMotion),
    dark: resolve(theme, true, width, fontScale, reducedMotion),
    go: (href, carried) => {
      if (/^[a-z][a-z\d+.-]*:/i.test(href)) void Linking.openURL(href);
      else if (navigate) leave(() => navigate(href, ...(carried ? [carried] : [])));
      else console.error(`Cannot open ${href}. Pass navigate to DesignSystem.`);
    },
    pass: (href) => { if (navigate) navigate(href); else console.error(`Cannot open ${href}. Pass navigate to DesignSystem.`); },
    copy: async (text) => {
      if (copy) return copy(text);
      console.error('Nothing can be copied yet. Pass copy to DesignSystem.');
      throw new Error('No copy function');
    },
    pick: async (what) => {
      if (pick) return pick(what);
      console.error('Nothing can be chosen yet. Pass pick to DesignSystem.');
      return [];
    },
    tap: () => { void tap?.(); },
    store,
  }), [theme, dark, width, fontScale, reducedMotion, navigate, copy, pick, tap, store]);
  const [what, show] = useState<ReactNode>(null);
  const above = useMemo(() => ({ show, offset: toastOffset }), [toastOffset]);
  return <Context.Provider value={value}><Looks.Provider value={looks}><Above.Provider value={above}>{children}{what}{last ? <Fading key={last.id} color={last.color} ms={value.tokens.motion.effectSlow.ms} /> : null}</Above.Provider></Looks.Provider></Context.Provider>;
}

function useValue(): Value {
  const v = useContext(Context);
  if (!v) throw new Error('Put DesignSystem around the app before using its components.');
  return v;
}
export const useTokens = () => useValue().tokens;
/** For what is dark in both modes, such as the page around a photograph or the controls on a film. */
export const useDark = () => useValue().dark;
export const useGo = () => useValue().go;
export const usePass = () => useValue().pass;
export const useCopy = () => useValue().copy;
export const usePick = () => useValue().pick;
export const useTap = () => useValue().tap;
export const useStore = () => useValue().store;

/** On a tint muted words would be too faint, so inside it they take the full ink. */
export function OnTint({ children }: { children: ReactNode }) {
  const v = useValue();
  const value = useMemo<Value>(() => ({ ...v, tokens: { ...v.tokens, color: { ...v.tokens.color, inkMuted: v.tokens.color.ink } } }), [v]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** The button that answers an Alert has the brand colour, and no other does. */
export function Answers({ children }: { children: ReactNode }) {
  const v = useValue();
  const value = useMemo<Value>(() => { const { accentFill: action, onAccent: onAction } = v.tokens.color; return { ...v, tokens: { ...v.tokens, color: { ...v.tokens.color, action, onAction } } }; }, [v]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** Already inside a card, dialog, sheet or panel, so what is in it does not draw a box of its own. */
export const Boxed = createContext(false);

/** On a grey band a secondary button would disappear, so what draws the band passes a fill and an edge. */
export const Raised = createContext<{ fill: string; edge: string } | null>(null);
/** Inside a Dialog the danger button is filled, because it is the answer to a question. Dialog passes the two colours. */
export const Solid = createContext<{ fill: string; words: string } | null>(null);

/**
 * What a component needs to know about its place.
 * row and stretch let a button hug its label in a column, where native layout would stretch it.
 * edge: 'flush' is a Card with no padding, so its content brings its own. 'padded' is a Sheet, where a List reaches the edges.
 * 'bare' is inside Tabs, where rows line up with the tabs.
 */
export const Layout = createContext<{ row: boolean; stretch: boolean; edge?: 'flush' | 'padded' | 'bare' }>({ row: false, stretch: true });
export function useHug(): ViewStyle {
  const { row, stretch } = useContext(Layout);
  return !row && stretch ? { alignSelf: 'flex-start' } : {};
}

/** Corners for a button joined to others: round only at the ends. */
export const corners = (place: 'start' | 'middle' | 'end' | undefined, radius: number): ViewStyle => ({
  borderRadius: radius,
  ...(place && place !== 'start' ? { borderTopLeftRadius: 0, borderBottomLeftRadius: 0 } : {}),
  ...(place && place !== 'end' ? { borderTopRightRadius: 0, borderBottomRightRadius: 0 } : {}),
});
