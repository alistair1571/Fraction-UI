import { Rising } from './rising.web';
import './stack.css';
import type { StackProps } from './stack.props';

export function Stack({ children, gap, direction, rowFrom, align, justify, wrap, inset, grow, rise }: StackProps) {
  const looks = { className: 'ds-stack', 'data-gap': gap, 'data-direction': direction, 'data-row-from': rowFrom, 'data-align': align, 'data-justify': justify, 'data-wrap': wrap || undefined, 'data-inset': inset, 'data-grow': grow || undefined };
  return rise ? <Rising {...looks}>{children}</Rising> : <div {...looks}>{children}</div>;
}
