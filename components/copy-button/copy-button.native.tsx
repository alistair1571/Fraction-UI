import { useEffect } from 'react';
import { AccessibilityInfo, Text as NativeText, View } from 'react-native';
import { Glyph } from '../icon/icon.native';
import { Press } from '../shared/motion.native';
import { useCopy, useHug, useTokens } from '../shared/provider.native';
import { Swap } from '../shared/swap.native';
import { controlSize, hitSlop } from '../shared/theme.native';
import { useCopied, words, type CopyButtonProps } from './copy-button.props';

export function CopyButton({ value, about, look = 'button', size = 'md' }: CopyButtonProps) {
  const t = useTokens();
  const hug = useHug();
  const write = useCopy();
  const [state, copy] = useCopied(() => write(value));
  useEffect(() => { if (state) AccessibilityInfo.announceForAccessibility(words[state]); }, [state]);
  const side = controlSize(t, size);
  const text = look === 'button';
  const word = (color: string) => [t.text.button, { color }];
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', flexShrink: 0, gap: t.space.tight }, hug]}>
      {!text && state === 'failed' ? <NativeText style={[t.text.caption, { color: t.color.negative }]}>{words.failed}</NativeText> : null}
      <Press
        accessibilityRole="button"
        accessibilityLabel={`Copy ${about}`}
        hitSlop={hitSlop(t, side)}
        onPress={copy}
        style={[
          { minHeight: side, minWidth: side, alignItems: 'center', justifyContent: 'center', borderRadius: size === 'lg' ? t.radius.buttonLg : t.radius.button, backgroundColor: text ? t.color.sunken : 'transparent' },
          text && { paddingHorizontal: size === 'lg' ? t.space.inset : t.space.group },
        ]}
      >
        {text ? (
          <Swap show={state === 'copied' ? 1 : state === 'failed' ? 2 : 0}>
            {[<NativeText style={word(t.color.ink)}>Copy</NativeText>, <><Glyph name="check" color={t.color.ink} /><NativeText style={word(t.color.ink)}>{words.copied}</NativeText></>, <NativeText style={word(t.color.negative)}>{words.failed}</NativeText>]}
          </Swap>
        ) : <Glyph name={state === 'copied' ? 'check' : 'copy'} color={t.color.ink} />}
      </Press>
    </View>
  );
}
