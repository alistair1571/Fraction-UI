import type { Prop } from './types.ts';

/** What every chart shares, so that one learnt is all learnt. */
export const chartProps = {
  label: { name: 'label', type: 'string', required: true, note: 'What is measured, and how often: Sales each month. Shown above the chart, and its name when read aloud.' },
  summary: { name: 'summary', type: 'string', required: true, note: 'What it shows, in one true sentence: Sales rose from £2,200 to £4,210 in a year. Read aloud in place of the drawing.' },
  show: { name: 'show', type: '(value: number) => string', note: 'Writes an amount for reading, with its unit: £4,210. Used on the axis, in the labels and in the table.' },
  loading: { name: 'loading', type: 'boolean', default: 'false', note: 'Before the first figures. Later ones replace the old in place.' },
  empty: { name: 'empty', type: 'string', note: 'What to say when there are no figures: No sales yet this year.' },
} satisfies Record<string, Prop>;

export const chartReading = [
  'One stop for the Tab key. The arrow keys move from figure to figure, and each is read with its name.',
  'A button swaps the drawing for a table with every figure, so nothing depends on seeing or pointing.',
];
export const chartStates = [
  { name: 'loading', behaviour: 'The name stays, and a Skeleton takes the exact place of the drawing.' },
  { name: 'empty', behaviour: 'The name stays, with the sentence from empty in the middle. No axis and no made-up shape.' },
];
export const honest = 'Never make up figures, not even as a placeholder. Ask for the source, or use empty.';
