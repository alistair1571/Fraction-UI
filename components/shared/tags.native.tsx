import { Pressable, Text as NativeText, View } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { Enter, ease, useMoved } from './motion.native';
import { hitSlop } from './theme.native';
import { useTokens } from './provider.native';

/** Answers in a field, each with a cross. */
export function Tags({ tags, lit, disabled, onRemove, onCorrect }: { tags: { value: string; label: string; wrong?: string | undefined }[]; lit?: boolean; disabled?: boolean | undefined; onRemove: (value: string) => void; onCorrect?: (value: string) => void }) {
  const t = useTokens();
  const moved = useMoved(tags.length);
  const height = t.size.controlSm - 2 * t.space.pair;
  const slop = hitSlop(t, height);
  return (
    <>
      {tags.map((x, i) => {
        const on = lit && i === tags.length - 1;
        const color = on ? t.color.onAction : disabled ? t.color.inkMuted : x.wrong ? t.color.negative : t.color.ink;
        return (
          <Enter key={x.value} as="pop" still={!moved} style={{ maxWidth: '100%' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: height, paddingLeft: t.space.related, ...(disabled ? { paddingRight: t.space.related } : {}), borderRadius: t.radius.tag, backgroundColor: on ? t.color.action : disabled ? t.color.surface : t.color.sunken }}>
              <Pressable disabled={!x.wrong || !!disabled} accessibilityRole={x.wrong ? 'button' : 'text'} accessibilityLabel={x.wrong ? `${x.label}. ${x.wrong}. Correct it` : x.label} onPress={() => onCorrect?.(x.value)} style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1, gap: t.space.tight }}>
                {x.wrong && !disabled ? <Glyph name="error" size="sm" color={color} /> : null}
                {/* Cut in the middle, so the ending of an address still shows. */}
                <NativeText numberOfLines={1} ellipsizeMode="middle" style={[t.text.strong, { flexShrink: 1, color, textDecorationLine: x.wrong ? 'underline' : 'none' }]}>{x.label}</NativeText>
              </Pressable>
              {!disabled && (
                <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${x.label}`} hitSlop={{ top: slop, bottom: slop, left: 0, right: t.space.pair }} onPress={() => { ease(t); onRemove(x.value); }} style={({ pressed }) => ({ justifyContent: 'center', alignItems: 'center', minWidth: t.size.iconLg + t.space.pair, minHeight: height, opacity: pressed ? 0.5 : 1 })}>
                  <Glyph name="close" size="sm" color={on || x.wrong ? color : t.color.inkMuted} />
                </Pressable>
              )}
            </View>
          </Enter>
        );
      })}
    </>
  );
}
