import { useLayoutEffect, useRef } from 'react';
import { figureIn } from './figure';
import { leaveBehind, useMoved } from './motion.web';
import { Roll } from './roll.web';
import './shown.css';

function Words({ text, still }: { text: string; still: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => { const el = ref.current!; return () => leaveBehind(el); }, []);
  return <span ref={ref} className="ds-shown-words" data-new={still ? undefined : true}>{text}</span>;
}
/** A value that can change. The digits of a figure roll. Other words slip up as the new ones take their place. */
export function Shown({ text }: { text: string }) {
  const moved = useMoved(text);
  const n = figureIn(text);
  return <span className="ds-shown">{n === null ? <Words key={text} text={text} still={!moved} /> : <><Roll text={text} value={n} /><span className="ds-hidden">{text}</span></>}</span>;
}
