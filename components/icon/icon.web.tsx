'use client';
import { createElement, useRef } from 'react';
import { useTurn } from '../shared/turn.web';
import './icon.css';
import type { IconProps } from './icon.props';
import { icons } from './icons';

/** For use inside other components: takes the colour of the text around it. */
export function Glyph({ name, size = 'md', tone, label }: Omit<IconProps, 'tone'> & { tone?: IconProps['tone'] }) {
  const ref = useRef<SVGSVGElement>(null);
  useTurn(ref, name);
  return (
    <svg ref={ref} className="ds-icon" data-size={size} data-tone={tone} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      {icons[name].map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs }))}
    </svg>
  );
}

export function Icon({ tone = 'default', ...rest }: IconProps) {
  return <Glyph tone={tone} {...rest} />;
}
