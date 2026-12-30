'use client';
import { Roll } from '../shared/roll.web';
import './status-dot.css';
import { rounded, useCount, type StatusDotProps } from './status-dot.props';

function Live({ label, tone, count }: { label: string; tone: string; count: number | undefined }) {
  const shown = useCount(count);
  if (shown === undefined) return null;
  return <span className="ds-status" data-tone={tone} data-live=""><span className="ds-hidden">{`${rounded(shown)} ${label}`}</span><Roll text={rounded(shown)} value={shown} /><span aria-hidden="true">{label}</span></span>;
}
export function StatusDot(props: StatusDotProps) {
  const { label, tone = 'muted' } = props;
  // A count that has not come yet is still a count.
  if ('count' in props) return <Live label={label} tone={tone} count={props.count} />;
  return <span className="ds-status" data-tone={tone}>{label}</span>;
}
