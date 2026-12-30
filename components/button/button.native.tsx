import { Asks } from './ask.native';
import type { ButtonProps } from './button.props';
import { Face } from './face.native';
import { usePress } from './use-press';

function Plain({ onPress, submit: _, ...rest }: ButtonProps) {
  const { press, busy, done } = usePress(onPress);
  return <Face {...rest} press={press} busy={busy} worked={done} />;
}

export function Button(props: ButtonProps) {
  return props.confirm ? <Asks {...props} /> : <Plain {...props} />;
}
