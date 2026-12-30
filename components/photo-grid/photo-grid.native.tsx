import { useRef, useState, type ComponentRef } from 'react';
import { Animated, Pressable, Text as NativeText, View } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { Lightbox } from '../lightbox/lightbox.native';
import { ease, Enter, useFollow } from '../shared/motion.native';
import { sideways, usePan } from '../shared/pan.native';
import { rowsOf } from '../shared/photo';
import { Picture } from '../shared/picture.native';
import { useDark, useTap, useTokens } from '../shared/provider.native';
import { sweep, tallAt, type PhotoGridProps } from './photo-grid.props';

function One({ p, on, choosing, rest, pressable, onPress }: { p: PhotoGridProps['pictures'][number]; on: boolean; choosing: boolean; rest: number; pressable: boolean; onPress: () => void }) {
  const t = useTokens();
  const dark = useDark();
  const at = useFollow(on ? 1 : 0, 'touch');
  return (
    <Pressable accessible accessibilityRole={choosing ? 'checkbox' : pressable ? 'button' : 'image'} accessibilityLabel={rest ? `${p.alt}, and ${rest} more` : p.alt} {...(choosing ? { accessibilityState: { checked: on } } : {})} disabled={!pressable} onPress={onPress} style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.85 : 1 })}>
      <Animated.View style={{ flex: 1, transform: [{ scale: t.reducedMotion ? 1 : at.interpolate({ inputRange: [0, 1], outputRange: [1, 0.92] }) }] }}>
        <Picture src={p.src} alt={p.alt} radius={t.radius.card} opens={pressable && !choosing} style={{ flex: 1 }}>
          {rest ? <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' }}><View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: dark.color.canvas, opacity: 0.6 }} /><NativeText style={[t.text.heading, { color: dark.color.ink }]}>{`+${rest}`}</NativeText></View> : null}
        </Picture>
      </Animated.View>
      {choosing ? <View style={{ position: 'absolute', top: t.space.related, right: t.space.related, width: t.size.iconLg, height: t.size.iconLg, borderRadius: t.size.iconLg / 2, borderWidth: t.border.focus, borderColor: t.color.canvas, backgroundColor: on ? t.color.ink : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{on ? <Enter as="pop"><Glyph name="check" size="sm" color={t.color.canvas} /></Enter> : null}</View> : null}
    </Pressable>
  );
}

export function PhotoGrid({ label, pictures, most, opens = true, chosen = [], onChoose }: PhotoGridProps) {
  const t = useTokens();
  const tap = useTap();
  const [wide, setWide] = useState(Math.round(t.width * 0.9));
  const [open, setOpen] = useState<string | null>(null);
  const shown = most !== undefined && most < pictures.length ? pictures.slice(0, most) : pictures;
  const rest = pictures.length - shown.length;
  const gap = t.space.tight;
  const rows = rowsOf(shown, Math.floor(wide), tallAt(wide), gap);
  // Taking one away slides the others into their new rows.
  const key = shown.map((p) => p.id).join('|');
  const was = useRef(key);
  if (was.current !== key) { was.current = key; ease(t); }
  let n = 0, down = 0;
  const lines = rows.map((row) => { let left = 0; const top = down; down += row[0]!.height + gap; return row.map((r) => { const at = { ...r, n: n++, left, top }; left += r.width + gap; return at; }); });
  const all = lines.flat();
  const ids = shown.map((p) => p.id);
  const drag = useRef<{ from: number; was: string[]; x: number; y: number } | undefined>(undefined);
  const under = (x: number, y: number) => all.find((r) => x >= r.left && x <= r.left + r.width && y >= r.top && y <= r.top + r.height)?.n ?? -1;
  const box = useRef<ComponentRef<typeof View>>(null);
  const place = useRef({ x: 0, y: 0 });
  // A finger drawn across takes all it goes over.
  const pan = usePan({
    takes: (g) => !!onChoose && sideways(g),
    keeps: () => !!drag.current,
    down: (_, g) => box.current?.measureInWindow((x, y) => { place.current = { x, y }; const from = under(g.x0 - x, g.y0 - y); if (from >= 0) drag.current = { from, was: chosen, x, y }; }),
    move: (_, g) => { const d = drag.current; if (!d) return; const to = under(g.moveX - d.x, g.moveY - d.y); if (to < 0) return; const next = sweep(ids, d.was, d.from, to); if (next.join() !== chosen.join()) { tap(); onChoose!(next); } },
    up: () => { drag.current = undefined; },
    cancel: () => { drag.current = undefined; },
  });
  const press = (id: string) => { if (onChoose) { tap(); onChoose(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id]); } else setOpen(id); };
  return (
    <View ref={box} collapsable={false} accessibilityRole="list" accessibilityLabel={label} {...pan} onLayout={(e) => { const w = e.nativeEvent.layout.width; if (w) setWide(w); }} style={{ gap }}>
      {lines.map((row) => <View key={ids[row[0]!.n]} style={{ flexDirection: 'row', gap }}>{row.map((r) => { const p = shown[r.n]!; return <View key={p.id} style={{ width: r.width, height: r.height }}><One p={p} on={chosen.includes(p.id)} choosing={!!onChoose} rest={!onChoose && r.n === shown.length - 1 ? rest : 0} pressable={opens || !!onChoose} onPress={() => press(p.id)} /></View>; })}</View>)}
      {opens && !onChoose ? <Lightbox pictures={pictures} open={open} onOpen={setOpen} /> : null}
    </View>
  );
}
