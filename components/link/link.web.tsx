'use client';
import { Glyph } from '../icon/icon.web';
import { useAnchor } from '../shared/provider.web';
import './link.css';
import type { LinkProps } from './link.props';

export function Link({ children, href, standalone, external, tone = 'default' }: LinkProps) {
  const anchor = useAnchor(href);
  return (
    <a className="ds-link" data-tone={tone} data-standalone={standalone || undefined} {...anchor} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>
      {children}
      {external && <><Glyph name="external" size="sm" /><span className="ds-hidden"> (opens in a new tab)</span></>}
    </a>
  );
}
