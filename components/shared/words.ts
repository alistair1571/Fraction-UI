import { Children, isValidElement, type ReactNode } from 'react';

/** The words inside some content, for searching it. What a component draws from its own props, other than children, is not seen. */
export function wordsOf(node: ReactNode): string {
  return Children.toArray(node).map((x) => (typeof x === 'string' || typeof x === 'number' ? String(x) : isValidElement<{ children?: ReactNode }>(x) ? wordsOf(x.props.children) : '')).join(' ').replace(/\s+/g, ' ').trim();
}
