'use client';
import { createContext, useContext, useRef, type CSSProperties } from 'react';
import { plainOf } from '../shared/same-letters';
import { useWords } from '../shared/letters.web';
import './text.css';
import type { TextProps } from './text.props';

const Inside = createContext(false);

export function Text({ children, kind, tone, numeric, level, lines, align, whenChanged }: TextProps) {
  // Text inside Text is a span that takes its parent's style unless told otherwise.
  const nested = useContext(Inside);
  const ref = useRef<HTMLElement>(null);
  useWords(ref, whenChanged ? plainOf(children) : undefined, whenChanged);
  const Tag = nested ? 'span' : level ? (`h${level}` as const) : 'p';
  return (
    <Tag
      ref={ref as never}
      className={whenChanged ? 'ds-text ds-words' : 'ds-text'}
      data-kind={kind ?? (nested ? undefined : 'body')}
      data-tone={tone ?? (nested ? undefined : 'default')}
      data-numeric={numeric || undefined}
      data-align={align}
      data-lines={lines}
      style={lines ? ({ '--ds-lines': lines } as CSSProperties) : undefined}
    >
      <Inside.Provider value>{children}</Inside.Provider>
    </Tag>
  );
}
