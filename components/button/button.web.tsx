'use client';
import { Asks } from './ask.web';
import './button.css';
import type { ButtonProps } from './button.props';
import { Face } from './face.web';
import { usePress } from './use-press';

function Plain({ onPress, ...rest }: ButtonProps) {
  const { press, busy, done } = usePress(onPress);
  return <Face {...rest} press={press} busy={busy} worked={done} />;
}

export function Button(props: ButtonProps) {
  return props.confirm ? <Asks {...props} /> : <Plain {...props} />;
}
