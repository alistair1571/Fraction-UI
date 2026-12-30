'use client';
import { useRef, type HTMLAttributes } from 'react';
import { useMoves } from '../shared/motion.web';

/** A Stack in which what is added rises into place, one after another. What was there from the start does not. */
export function Rising(looks: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  useMoves(ref, { way: 'rise' });
  return <div ref={ref} {...looks} data-rise="" />;
}
