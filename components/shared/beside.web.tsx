'use client';
import { useLayoutEffect, useRef, type HTMLAttributes } from 'react';
import { leaveBehind } from './motion.web';
import './beside.css';

/** One of several of the same rank, such as a tab or a month. Give it a key, and put it in an element with the class ds-beside whose data-way is on or back. */
export function Beside({ className = '', ...rest }: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { const el = ref.current!; return () => leaveBehind(el); }, []);
  return <div {...rest} ref={ref} className={`ds-beside-one ${className}`} />;
}
