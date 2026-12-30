import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, Image, Text as NativeText, View, type StyleProp, type ViewStyle } from 'react-native';
import { useFollow } from './motion.native';
import { useTokens } from './provider.native';

export interface Place { x: number; y: number; width: number; height: number; radius: number }
/** Every picture on the screen, so that one can be opened from its own place, and go back to it. */
const placed = new Map<string, Set<{ where: () => Promise<Place | undefined>; hide: (on: boolean) => void }>>();
export const findPicture = (src: string) => [...(placed.get(src) ?? [])].at(-1);

function Layer({ src, alt, fit, still, onReady, onFail }: { src: string; alt: string; fit: 'cover' | 'contain'; still: boolean; onReady: () => void; onFail: () => void }) {
  const [here, setHere] = useState(still);
  const at = useFollow(here ? 1 : 0, 'effect', { from: still ? 1 : 0 });
  return <Animated.View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: at }}><Image accessible={!!alt} accessibilityLabel={alt} accessibilityRole="image" source={{ uri: src }} resizeMode={fit} onLoad={() => { setHere(true); onReady(); }} onError={onFail} style={{ width: '100%', height: '100%' }} /></Animated.View>;
}
/**
 * A picture in a place that is already there. It fills it, or fits inside it.
 * Another src crosses over from the last one, and the last one stays until the new one is ready.
 */
export function Picture({ src, alt, lost = alt, fit = 'cover', bare, radius = 0, opens, style, onReady, onFail, children }: { src: string; alt: string; /** Said in its place if it is lost, where alt is empty because something else says it. */ lost?: string; fit?: 'cover' | 'contain'; /** No grey behind it. */ bare?: boolean; radius?: number; /** A Lightbox may take it from here. */ opens?: boolean; style?: StyleProp<ViewStyle>; onReady?: () => void; onFail?: () => void; children?: ReactNode }) {
  const t = useTokens();
  const box = useRef<ComponentRef<typeof View>>(null);
  const [now, setNow] = useState({ src, alt });
  const [old, setOld] = useState<{ src: string; alt: string }>();
  const [failed, setFailed] = useState(false);
  const [hidden, setHidden] = useState(false);
  if (now.src !== src) { setOld(failed ? undefined : now); setNow({ src, alt }); setFailed(false); }
  useEffect(() => {
    if (!opens) return;
    const me = { hide: setHidden, where: () => new Promise<Place | undefined>((done) => { const el = box.current; if (!el) { done(undefined); return; } const late = setTimeout(() => done(undefined), 120); el.measureInWindow((x, y, width, height) => { clearTimeout(late); done(width && height ? { x, y, width, height, radius } : undefined); }); }) };
    const all = placed.get(src) ?? new Set();
    placed.set(src, all.add(me));
    return () => { all.delete(me); if (!all.size) placed.delete(src); };
  }, [src, opens, radius]);
  useEffect(() => { if (!old) return; const timer = setTimeout(() => setOld(undefined), 4000); return () => clearTimeout(timer); }, [old]);
  return (
    <View ref={box} collapsable={false} style={[{ overflow: 'hidden', borderRadius: radius, backgroundColor: bare ? 'transparent' : t.color.sunken, opacity: hidden ? 0 : 1 }, style]}>
      {old && <Layer key={old.src} src={old.src} alt="" fit={fit} still onReady={() => {}} onFail={() => {}} />}
      {failed
        ? <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center', padding: t.space.group }}><NativeText style={[t.text.caption, { color: t.color.inkMuted, textAlign: 'center' }]}>{lost}</NativeText></View>
        : <Layer key={now.src} src={now.src} alt={now.alt} fit={fit} still={false} onReady={() => { onReady?.(); setTimeout(() => setOld(undefined), t.motion.effect.ms); }} onFail={() => { setFailed(true); setOld(undefined); onFail?.(); }} />}
      {children}
    </View>
  );
}
