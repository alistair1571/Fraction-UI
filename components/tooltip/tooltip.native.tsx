import type { TooltipProps } from './tooltip.props';

/** Nothing can hover on a phone, so only the control is drawn. Its own label is what a screen reader reads. */
export function Tooltip({ children }: TooltipProps) {
  return children;
}
