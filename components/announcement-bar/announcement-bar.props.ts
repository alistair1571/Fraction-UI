export interface AnnouncementBarProps {
  text: string;
  action?: { label: string; href?: string; onPress?: () => void };
  tone?: 'muted' | 'caution';
  trial?: { left: number; total: number };
  onClose?: () => void;
}
/** Near the end of a trial it asks for attention by itself, and stays. */
export const ending = (trial: AnnouncementBarProps['trial']) => !!trial && trial.left <= 3;
export const daysLeft = ({ left }: { left: number }) => (left <= 0 ? 'Your trial ends today.' : `${left} ${left === 1 ? 'day' : 'days'} left.`);
/** How much of the trial is used, from 0 to 1. */
export const used = ({ left, total }: { left: number; total: number }) => (total > 0 ? Math.min(1, Math.max(0, (total - left) / total)) : 0);
