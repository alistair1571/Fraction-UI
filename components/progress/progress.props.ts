export interface ProgressProps {
  label: string;
  value?: number;
  max?: number;
  amount?: string;
  detail?: string;
  limit?: boolean;
  tone?: 'default' | 'caution' | 'negative';
  look?: 'line' | 'mark' | 'words';
  result?: 'done' | 'failed';
}
/** How much of the line is filled, from 0 to 100. */
export const partOf = (value: number, max: number) => (max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0);
