import type { AnchorHTMLAttributes } from 'react';
import { useAnchor } from './provider.web';

/** A link with the look of whatever it is part of. A plain click goes through the router. */
export function Anchor({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const anchor = useAnchor(href);
  return <a {...rest} href={href} onClick={(e) => { onClick?.(e); anchor.onClick(e); }} />;
}
