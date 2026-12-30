import type { CSSProperties } from 'react';
import './ring.css';

/** A small ring. It turns, or fills as far as part, and then closes round a tick or a cross. held keeps it with a finger. */
export function Ring({ part, result, held }: { part?: number | undefined; result?: 'done' | 'failed' | undefined; held?: boolean }) {
  return (
    <svg className="ds-ring" data-unknown={(part === undefined && !result && !held) || undefined} data-held={held || undefined} data-result={result} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={part === undefined ? undefined : ({ '--ds-left': 1 - part } as CSSProperties)}>
      <circle className="ds-ring-track" cx="12" cy="12" r="9" />
      <circle className="ds-ring-arc" pathLength={1} cx="12" cy="12" r="9" />
      {result === 'done' && <path className="ds-ring-sign" pathLength={1} d="M8 12.4l2.8 2.8L16 9.6" />}
      {result === 'failed' && <path className="ds-ring-sign" pathLength={1} d="M9 9l6 6M15 9l-6 6" />}
    </svg>
  );
}
