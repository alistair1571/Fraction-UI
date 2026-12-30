import { Children, createContext, Fragment, isValidElement, useContext, useEffect, useRef, useState, type ComponentRef, type ReactElement, type ReactNode } from 'react';
import { Animated, Image, Modal, Pressable, ScrollView, Text as NativeText, useWindowDimensions, View, type TextStyle } from 'react-native';
import { Avatar } from '../avatar/avatar.native';
import { Link } from '../link/link.native';
import { animate, ease, useFollow } from '../shared/motion.native';
import { mono } from '../shared/mono.native';
import { Layout, useGo, useTokens } from '../shared/provider.native';
import { slanted } from '../shared/theme.native';
import { wordsOf } from '../shared/words';
import { partsOf, when, type ArticleNoteProps, type ArticlePictureProps, type ArticleTextProps } from './article-text.props';

type Element = ReactElement<{ children?: ReactNode; href?: string; src?: string; alt?: string }>;
const Bleed = createContext(0);

/** One block of the writing with its side notes, which open under it when their number is pressed. */
function Block({ style, children, first, before }: { style: TextStyle[]; children: ReactNode; /** The number of its first note. */ first: number; before?: ReactNode }) {
  const t = useTokens();
  const go = useGo();
  const [open, setOpen] = useState<number[]>([]);
  const notes: { n: number; words: ReactNode }[] = [];
  const flip = (n: number) => { ease(t); setOpen((was) => (was.includes(n) ? was.filter((x) => x !== n) : [...was, n])); };
  const inside = (node: ReactNode): ReactNode => Children.map(node, (x) => {
    if (!isValidElement(x)) return typeof x === 'string' ? x.replace(/\s+/g, ' ') : x;
    const e = x as Element;
    if (e.type === ArticleNote) {
      const n = first + notes.length;
      notes.push({ n, words: e.props.children });
      return <NativeText accessibilityRole="button" accessibilityLabel={`Side note ${n}`} accessibilityState={{ expanded: open.includes(n) }} onPress={() => flip(n)} style={[t.text.micro, open.includes(n) ? { backgroundColor: t.color.sunken } : {}]}>{`  ${n}  `}</NativeText>;
    }
    if (e.type === Fragment || typeof e.type === 'function') return e.type === Fragment ? inside(e.props.children) : e;
    if (e.type === 'br') return '\n';
    if (e.type === 'a') return <NativeText accessibilityRole="link" onPress={() => { if (e.props.href) go(e.props.href); }} style={{ textDecorationLine: 'underline' }}>{inside(e.props.children)}</NativeText>;
    const look = e.type === 'strong' || e.type === 'b' ? { fontFamily: t.text.heading.fontFamily } : e.type === 'em' || e.type === 'i' ? slanted(t) : e.type === 'code' ? mono : {};
    return <NativeText style={look as TextStyle}>{inside(e.props.children)}</NativeText>;
  });
  const words = inside(children);
  return (
    <View style={{ gap: t.space.related }}>
      <View style={{ flexDirection: 'row' }}>{before}<NativeText style={[...style, { flex: 1 }]}>{words}</NativeText></View>
      {notes.filter((x) => open.includes(x.n)).map((x) => <View key={x.n} accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: t.space.related, padding: t.space.related, borderRadius: t.radius.tag, backgroundColor: t.color.sunken }}><NativeText style={[t.text.micro, { color: t.color.ink }]}>{x.n}</NativeText><NativeText style={[t.text.caption, { flex: 1, color: t.color.inkMuted }]}>{x.words}</NativeText></View>)}
    </View>
  );
}
/** How many side notes there are in some content. */
const notesIn = (node: ReactNode): number => Children.toArray(node).reduce<number>((sum, x) => sum + (isValidElement<{ children?: ReactNode }>(x) ? (x.type === ArticleNote ? 1 : notesIn(x.props.children)) : 0), 0);
const only = (node: ReactNode, ...kinds: string[]) => Children.toArray(node).filter((x): x is Element => isValidElement(x) && kinds.includes(String((x as Element).type)));

/** The same elements as on the web, drawn with what a phone has. */
function Writing({ children }: { children: ReactNode }) {
  const t = useTokens();
  let note = 1;
  const take = (node: ReactNode) => { const from = note; note += notesIn(node); return from; };
  const body = [t.text.lead, { color: t.color.ink }] as TextStyle[];
  const quiet = [t.text.caption, { color: t.color.inkMuted }];
  const draw = (node: ReactNode): ReactNode => Children.map(node, (x, i) => {
    if (typeof x === 'string') return x.trim() ? <NativeText style={body}>{x.trim()}</NativeText> : null;
    if (!isValidElement(x)) return x;
    const e = x as Element;
    const kids = e.props.children;
    switch (e.type) {
      case Fragment: case 'div': case 'section': return draw(kids);
      case 'h1': case 'h2': return <NativeText accessibilityRole="header" style={[t.text.subtitle, { color: t.color.ink, marginTop: i ? t.space.block : 0 }]}>{kids}</NativeText>;
      case 'h3': case 'h4': return <NativeText accessibilityRole="header" style={[t.text.heading, { color: t.color.ink, marginTop: i ? t.space.group : 0 }]}>{kids}</NativeText>;
      case 'p': return <Block style={body} first={take(kids)}>{kids}</Block>;
      case 'ul': case 'ol': return (
        <View style={{ gap: t.space.tight }}>{only(kids, 'li').map((li, n) => <Block key={n} style={body} first={take(li.props.children)} before={<NativeText style={[t.text.lead, { width: t.space.inset, color: t.color.inkMuted, fontVariant: ['tabular-nums'] }]}>{e.type === 'ol' ? `${n + 1}.` : '–'}</NativeText>}>{li.props.children}</Block>)}</View>
      );
      case 'blockquote': {
        const who = only(kids, 'cite', 'footer');
        const said = Children.toArray(kids).filter((k) => !who.includes(k as Element));
        return <View style={{ gap: t.space.group, paddingVertical: t.space.group }}><NativeText style={[t.text.subtitle, { color: t.color.ink }]}>{wordsOf(said)}</NativeText>{who.length ? <NativeText style={quiet}>{wordsOf(who)}</NativeText> : null}</View>;
      }
      case 'pre': return <ScrollView horizontal style={{ borderRadius: t.radius.card, backgroundColor: t.color.sunken }} contentContainerStyle={{ padding: t.space.inset }}><NativeText style={[t.text.small, mono, { color: t.color.ink }]}>{Children.toArray(isValidElement<{ children?: ReactNode }>(kids) ? kids.props.children : kids).join('')}</NativeText></ScrollView>;
      case 'table': {
        const rows = (from: ReactNode): Element[] => Children.toArray(from).flatMap((k) => (!isValidElement(k) ? [] : (k as Element).type === 'tr' ? [k as Element] : rows((k as Element).props.children)));
        return <ScrollView horizontal showsHorizontalScrollIndicator={false}><View>{rows(kids).map((r, n) => <View key={n} style={{ flexDirection: 'row', borderBottomWidth: t.border.divider, borderColor: t.color.line }}>{only(r.props.children, 'th', 'td').map((c, m) => <NativeText key={m} style={[c.type === 'th' ? t.text.strong : t.text.small, { width: t.size.iconLg * 5.5, paddingVertical: t.space.group, paddingRight: t.space.group, color: t.color.ink, fontVariant: ['tabular-nums'] }]}>{wordsOf(c.props.children)}</NativeText>)}</View>)}</View></ScrollView>;
      }
      case 'hr': return <View style={{ height: t.border.divider, marginVertical: t.space.block, backgroundColor: t.color.line }} />;
      case 'img': return <ArticlePicture src={e.props.src ?? ''} alt={e.props.alt ?? ''} />;
      default: return e;
    }
  });
  return <View style={{ gap: t.space.inset }}>{draw(children)}</View>;
}

export function ArticleText({ children, title, intro, by, date, minutes, contents = false }: ArticleTextProps) {
  const t = useTokens();
  const about = when(date, minutes);
  const parts = contents ? partsOf(children) : [];
  return (
    <Layout.Provider value={{ row: false, stretch: true }}>
      <Bleed.Provider value={t.width < t.breakpoints.medium ? t.space.block : 0}>
        <View style={{ width: '100%', maxWidth: t.breakpoints.medium + t.space.block * 2, alignSelf: 'center', gap: t.space.block * 1.5 }}>
          {title ? (
            <View style={{ gap: t.space.inset }}>
              <NativeText accessibilityRole="header" style={[t.text.display, { color: t.color.ink }]}>{title}</NativeText>
              {intro ? <NativeText style={[t.text.lead, { color: t.color.inkMuted }]}>{intro}</NativeText> : null}
              {by || about ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.group }}>
                  {by ? <Avatar name={by.name} size="lg" {...(by.photo ? { src: by.photo } : {})} /> : null}
                  <View>
                    {by ? <NativeText style={[t.text.strong, { color: t.color.ink }]}>{by.href ? <Link href={by.href}>{by.name}</Link> : by.name}</NativeText> : null}
                    {about ? <NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>{about}</NativeText> : null}
                  </View>
                </View>
              ) : null}
            </View>
          ) : null}
          {parts.length ? (
            <View style={{ gap: t.space.tight, paddingVertical: t.space.group, borderTopWidth: t.border.divider, borderBottomWidth: t.border.divider, borderColor: t.color.line }}>
              <NativeText accessibilityRole="header" style={[t.text.strong, { color: t.color.ink }]}>In this article</NativeText>
              {parts.map((p) => <NativeText key={p.id} style={[t.text.small, { color: t.color.inkMuted }]}>{p.label}</NativeText>)}
            </View>
          ) : null}
          <Writing>{children}</Writing>
        </View>
      </Bleed.Provider>
    </Layout.Provider>
  );
}

/** Read and numbered by ArticleText. By itself it is only its words. */
export function ArticleNote({ children }: ArticleNoteProps) {
  const t = useTokens();
  return <NativeText style={[t.text.caption, { color: t.color.inkMuted }]}>{children}</NativeText>;
}

interface Place { x: number; y: number; width: number; height: number }
export function ArticlePicture({ src, alt, caption, wide = false }: ArticlePictureProps) {
  const t = useTokens();
  const bleed = useContext(Bleed);
  const screen = useWindowDimensions();
  const small = useRef<ComponentRef<typeof View>>(null);
  const [shape, setShape] = useState(1.5);
  const [from, setFrom] = useState<Place>();
  const [at] = useState(() => new Animated.Value(0));
  const seen = useFollow(from ? 1 : 0, 'effect');
  const edge = wide ? bleed : 0;
  const full = Math.min(screen.width, screen.height * 0.9 * shape);
  const to: Place = { width: full, height: full / shape, x: (screen.width - full) / 2, y: (screen.height - full / shape) / 2 };
  useEffect(() => { if (!from) return; const run = animate(at, 1, t, t.reducedMotion ? 'effect' : 'move', { layout: true }); run.start(); return () => run.stop(); }, [from]);
  const shut = () => animate(at, 0, t, t.reducedMotion ? 'effectFast' : 'moveFast', { layout: true }).start(() => setFrom(undefined));
  const between = (k: keyof Place) => (from && !t.reducedMotion ? at.interpolate({ inputRange: [0, 1], outputRange: [from[k], to[k]] }) : to[k]);
  return (
    <View style={{ gap: t.space.group, marginVertical: t.space.group, marginHorizontal: -edge }}>
      <Pressable ref={small} accessibilityRole="imagebutton" accessibilityLabel={alt} accessibilityHint="Opens it on the whole screen" onPress={() => small.current?.measureInWindow((x, y, width, height) => { at.setValue(0); setFrom({ x, y, width, height }); })} style={{ aspectRatio: 1.5, overflow: 'hidden', borderRadius: edge ? 0 : t.radius.card, backgroundColor: t.color.sunken }}>
        <Image source={{ uri: src }} resizeMode="cover" onLoad={(e) => { const s = e.nativeEvent?.source; if (s?.width && s.height) setShape(s.width / s.height); }} style={{ width: '100%', height: '100%', opacity: from && !t.reducedMotion ? 0 : 1 }} />
      </Pressable>
      {caption ? <NativeText style={[t.text.caption, { color: t.color.inkMuted, paddingHorizontal: edge }]}>{caption}</NativeText> : null}
      {from ? (
        <Modal visible transparent animationType="none" onRequestClose={shut}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close the picture" onPress={shut} style={{ flex: 1 }}>
            <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: t.color.canvas, opacity: t.reducedMotion ? seen : at }} />
            <Animated.View style={{ position: 'absolute', overflow: 'hidden', borderRadius: t.radius.card, left: between('x'), top: between('y'), width: between('width'), height: between('height'), opacity: t.reducedMotion ? at : 1 }}><Image accessibilityLabel={alt} source={{ uri: src }} resizeMode="cover" style={{ width: '100%', height: '100%' }} /></Animated.View>
          </Pressable>
        </Modal>
      ) : null}
    </View>
  );
}
