import { createContext, useContext } from 'react';
import { Text as NativeText, type TextStyle } from 'react-native';
import { plainOf } from '../shared/same-letters';
import { Changing } from '../shared/letters.native';
import { useTokens } from '../shared/provider.native';
import { toneColor } from '../shared/theme.native';
import type { TextProps } from './text.props';

const Inside = createContext(false);
/** Tells Link that it is part of a sentence. */
export const useInsideText = () => useContext(Inside);

export function Text({ children, kind, tone, numeric, level, lines, align, whenChanged }: TextProps) {
  const t = useTokens();
  const nested = useContext(Inside);
  // Text inside Text takes its parent's style unless told otherwise.
  const style: TextStyle = {
    ...(kind || !nested ? t.text[kind ?? 'body'] : {}),
    ...(tone || !nested ? { color: toneColor(t, tone ?? 'default') } : {}),
    ...(numeric ? { fontVariant: ['tabular-nums'] } : {}),
    ...(align ? { textAlign: align === 'end' ? 'right' : align === 'center' ? 'center' : 'auto' } : {}),
    ...(nested ? {} : { flexShrink: 1 }),
  };
  const words = (more: object = {}) => (
    <NativeText style={style} numberOfLines={lines} accessibilityRole={level ? 'header' : undefined} {...more}>
      <Inside.Provider value>{children}</Inside.Provider>
    </NativeText>
  );
  // Inside a sentence there is nowhere to move to, so it changes at once.
  return whenChanged && !nested ? <Changing words={plainOf(children)} how={whenChanged} style={style}>{words}</Changing> : words();
}
