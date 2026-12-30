'use client';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useGrow } from '../shared/motion.web';
import './expandable-text.css';
import { tidy, worthHiding, type ExpandableTextProps } from './expandable-text.props';

export function ExpandableText({ children, about, lines = 3, kind = 'body' }: ExpandableTextProps) {
  const text = useRef<HTMLParagraphElement>(null);
  useGrow(text);
  const [all, setAll] = useState<number>();
  const [open, setOpen] = useState(false);
  useLayoutEffect(() => {
    const el = text.current!;
    // Its full height, cut or not.
    const count = () => setAll(Math.round(el.scrollHeight / (parseFloat(getComputedStyle(el).lineHeight) || 1)));
    count();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(count);
    watch.observe(el);
    return () => watch.disconnect();
  }, [children, kind]);
  const long = all !== undefined && all >= lines + worthHiding;
  const word = open ? 'Show less' : 'Read more';
  return (
    <div className="ds-expandable">
      <p ref={text} className="ds-expandable-text" data-kind={kind} data-cut={(all === undefined || (long && !open)) || undefined} style={{ '--ds-lines': lines } as CSSProperties}>{tidy(children)}</p>
      {long && <button className="ds-expandable-more" type="button" aria-expanded={open} aria-label={`${word}, ${about}`} onClick={() => setOpen(!open)}>{word}</button>}
    </div>
  );
}
