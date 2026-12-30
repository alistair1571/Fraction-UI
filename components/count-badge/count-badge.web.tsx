import { cloneElement, type ReactElement } from 'react';
import { useMoved } from '../shared/motion.web';
import './count-badge.css';
import { face, named, type CountBadgeProps } from './count-badge.props';

export function CountBadge({ count, label, children, dot }: CountBadgeProps) {
  const moved = useMoved(count);
  if (count <= 0) return children ?? null;
  const mark = <span key={dot ? 'dot' : face(count)} className="ds-count" data-moved={moved || undefined} data-dot={dot || undefined} aria-hidden="true">{dot ? null : face(count)}</span>;
  if (!children) return <span className="ds-count-alone">{mark}<span className="ds-hidden">{named(undefined, count, label)}</span></span>;
  const control = children as ReactElement<{ label?: string }>;
  return <span className="ds-count-on">{cloneElement(control, { label: named(control.props.label, count, label) })}{mark}</span>;
}
