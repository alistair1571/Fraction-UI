import { useState } from 'react';
import { Animated, Pressable, Text as NativeText, View } from 'react-native';
import { NumberField } from '../number-field/number-field.native';
import { Rating } from '../rating/rating.native';
import { enough } from '../rating/rating.props';
import { useFollow } from '../shared/motion.native';
import { Picture } from '../shared/picture.native';
import { useGo, useTokens } from '../shared/provider.native';
import { Skeleton } from '../skeleton/skeleton.native';
import { useToast } from '../toast/toast.native';
import { addedSaid, mostColours, priceSaid, useAmount, type ProductCardProps } from './product-card.props';

function Swatch({ name, swatch, on, onPress }: { name: string; swatch: string; on: boolean; onPress: () => void }) {
  const t = useTokens();
  const at = useFollow(on ? 1 : 0, 'touch');
  const side = t.space.inset;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={name} accessibilityState={{ selected: on }} hitSlop={{ top: t.space.group, bottom: t.space.group, left: t.space.tight, right: t.space.tight }} onPress={onPress} style={{ width: side, height: side, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ position: 'absolute', width: side, height: side, borderRadius: side / 2, borderWidth: t.border.focus, borderColor: t.color.ink, opacity: at, transform: [{ scale: at.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }] }} />
      <View style={{ width: side - 2 * t.space.pair, height: side - 2 * t.space.pair, borderRadius: side / 2, borderWidth: t.border.control, borderColor: t.color.sunken, backgroundColor: swatch }} />
    </Pressable>
  );
}

export function ProductCard(props: ProductCardProps) {
  if (props.loading) return <Skeleton label="the product" shape="text" count={2} picture />;
  return <Shown {...props} />;
}
function Shown({ name, href, price, picture, was, detail, rating, colours, count = 0, onAdd, basket, soldOut = false, line = false, level = 3 }: ProductCardProps) {
  const t = useTokens();
  const go = useGo();
  const [chosen, setChosen] = useState<string>();
  const amount = useAmount(count, onAdd);
  const toast = useToast();
  // An app has no way to find a button by its name, so it says in words where the thing went.
  const change = async (n: number) => { const more = n > amount.value; if (await amount.change(n) && more && basket) toast({ message: addedSaid(name) }); };
  const src = colours?.find((c) => c.name === chosen)?.picture ?? picture.src;
  const shown = colours?.slice(0, mostColours) ?? [];
  const rest = (colours?.length ?? 0) - shown.length;
  const open = () => go(href, { picture: src, title: name });
  const muted = [t.text.caption, { color: t.color.inkMuted }];
  return (
    <View style={line ? { flexDirection: 'row', alignItems: 'flex-start', gap: t.space.inset } : { gap: t.space.group }}>
      {/* The name says the same and is the link, so this is only for the finger. */}
      <Pressable accessible={false} importantForAccessibility="no" onPress={open} style={({ pressed }) => ({ width: line ? 2.5 * t.target : '100%', aspectRatio: 1, opacity: pressed ? 0.85 : 1 })}><Picture src={src} alt={picture.alt} radius={t.radius.card} style={{ flex: 1, ...(soldOut ? { opacity: 0.6 } : {}) }} /></Pressable>
      <View style={{ flex: line ? 1 : undefined, gap: t.space.pair, alignItems: 'flex-start' }}>
        <Pressable accessibilityRole="link" aria-level={level} accessibilityLabel={`${name}, ${priceSaid(price, was, soldOut)}`} onPress={open} style={{ gap: t.space.pair }}>
          <NativeText style={[t.text.strong, { color: t.color.ink }]}>{name}</NativeText>
          <NativeText style={[t.text.small, { color: soldOut ? t.color.inkMuted : t.color.ink, fontVariant: ['tabular-nums'] }]}>{soldOut ? 'Sold out' : price}{!soldOut && was ? <NativeText style={{ color: t.color.inkMuted, textDecorationLine: 'line-through' }}>{`  ${was}`}</NativeText> : null}</NativeText>
        </Pressable>
        {detail ? <NativeText style={muted}>{detail}</NativeText> : null}
        {rating && rating.count >= enough ? <Rating label={`Reviews of ${name}`} value={rating.value} count={rating.count} /> : null}
        {shown.length ? <View accessibilityLabel={`Colours of ${name}`} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.related, paddingTop: t.space.tight }}>{shown.map((c) => <Swatch key={c.name} name={c.name} swatch={c.swatch} on={chosen === c.name} onPress={() => setChosen(chosen === c.name ? undefined : c.name)} />)}{rest > 0 ? <NativeText accessibilityLabel={`${rest} more colours`} style={muted}>{`+${rest}`}</NativeText> : null}</View> : null}
        {onAdd && !soldOut ? <View style={{ paddingTop: t.space.related, alignSelf: 'stretch' }}><NumberField add="Add" size="sm" label={name} min={0} value={amount.value} saving={amount.saving} onChange={(n) => void change(n ?? 0)} />{amount.failed ? <NativeText accessibilityRole="alert" style={[t.text.caption, { color: t.color.ink, paddingTop: t.space.pair }]}>That was not saved. Try again.</NativeText> : null}</View> : null}
      </View>
    </View>
  );
}
