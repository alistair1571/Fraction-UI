import './badge.css';
import type { BadgeProps } from './badge.props';

export function Badge({ label, tone = 'muted' }: BadgeProps) {
  return <span className="ds-badge" data-tone={tone}>{label}</span>;
}
