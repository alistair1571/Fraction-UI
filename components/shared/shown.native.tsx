import { Text as NativeText, type TextStyle } from 'react-native';
import { figureIn } from './figure';
import { Enter, useMoved } from './motion.native';
import { Roll } from './roll.native';

/** A value that can change. The digits of a figure roll, and other words rise into place. */
export function Shown({ text, style }: { text: string; style: TextStyle[] }) {
  const moved = useMoved(text);
  const n = figureIn(text);
  if (moved && n !== null) return <Roll text={text} value={n} style={style} />;
  const words = <NativeText style={style}>{text}</NativeText>;
  return moved ? <Enter key={text} style={{ flexShrink: 1 }}>{words}</Enter> : words;
}
