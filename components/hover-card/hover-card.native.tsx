import type { HoverCardProps } from './hover-card.props';

/** Nothing can hover on a phone, so only the link is drawn. It leads to the same facts. */
export function HoverCard({ children }: HoverCardProps) {
  return children;
}
