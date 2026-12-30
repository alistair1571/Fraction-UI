import type { ReactNode } from 'react';
import './fold.css';

/** Opens and closes in place. What it holds stays drawn, so it can move both ways. */
export function Fold({ open, id, children }: { open: boolean; id?: string; children: ReactNode }) {
  return <div className="ds-unfold" id={id} data-open={open || undefined} inert={!open} aria-hidden={!open || undefined}><div>{children}</div></div>;
}
