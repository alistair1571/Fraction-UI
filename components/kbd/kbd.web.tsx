'use client';
import { useMac } from '../shared/mac.web';
import './kbd.css';
import { read, type KbdProps } from './kbd.props';

export function Kbd({ keys }: KbdProps) {
  const { turns, words } = read(keys, useMac());
  return (
    <span className="ds-kbd">
      <span className="ds-hidden">{words}</span>
      {turns.map((turn, i) => <span key={i} className="ds-kbd-turn" aria-hidden="true">{turn.map((face, j) => <kbd key={j} className="ds-kbd-key">{face}</kbd>)}</span>)}
    </span>
  );
}
