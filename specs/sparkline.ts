import { honest } from './chart.ts';
import type { Spec } from './types.ts';

export const sparkline: Spec = {
  name: 'Sparkline', status: 'built',
  purpose: 'Which way something is going, in the space of a word.',
  useWhen: ['Each row of a table or list has its own trend.', 'A sentence is clearer with the shape beside it.'],
  avoidWhen: [
    { when: 'People need to read amounts from it.', use: 'LineChart' },
    { when: 'The figure stands alone on the page.', use: 'MetricCard' },
  ],
  variants: [{ name: 'line', use: 'The default, for something that changes over time.' }, { name: 'bars', use: 'With bars, for counts, where a zero matters.' }],
  states: [
    { name: 'default', behaviour: 'As tall as the text beside it and four times as wide. The line is grey, with a gold dot on the latest.' },
    { name: 'pointing', behaviour: 'The dot moves to the nearest moment, and a Tooltip says what it was.' },
    { name: 'too little to draw', behaviour: 'With fewer than three figures it draws nothing, and keeps its place.' },
  ],
  required: {
    loading: { page: 'The Card round it shows it.' },
    empty: { state: 'too little to draw' },
    error: { page: 'The Card round it says so.' },
  },
  keyboard: 'It takes no keys. Nothing in it can be pressed.',
  props: [
    { name: 'summary', type: 'string', required: true, note: 'What it shows, in a few words: Up by a third since March. Read aloud in its place.' },
    { name: 'values', type: 'number[]', required: true, note: 'Oldest first.' },
    { name: 'at', type: 'string[]', note: 'The name of each moment. Lets people point at it.' },
    { name: 'show', type: '(value: number) => string', note: 'Writes the amount in the Tooltip.' },
    { name: 'bars', type: 'boolean', default: 'false', note: 'Small columns in place of a line.' },
    { name: 'scale', type: '[number, number]', note: 'Lowest and highest. Pass the same to every row, so rows can be compared.' },
  ],
  tokens: ['color.data1', 'color.dataRest', 'color.inkMuted', 'color.surface', 'motion.effectFast', 'motion.moveFast'],
  usage: `<Sparkline summary="Up by a third since March" values={orders} at={months} />`,
  examples: [{ title: 'In a table, on one scale', code: `<Sparkline summary="Steady" values={shop.orders} scale={[0, busiest]} />` }],
  wrong: { code: `<Sparkline values={[3, 5]} />`, why: 'Two figures are not a trend, and nobody can tell what it says.', instead: `<Text tone="muted">5 orders, 2 more than last week</Text>` },
  accessibility: ['An image with the summary as its name.', 'It never takes a stop for the Tab key. The figure beside it, or the page behind the row, carries the amounts.'],
  motion: ['A new figure moves the line on by one step, and the dot goes with it.', 'With reduced motion the new line fades in.'],
  responsive: ['Keeps its size. In a table on a phone it moves beside the figure.', 'Grows with the text around it.'],
  performance: ['A single path. Hundreds on a page are fine.'],
  notesForAI: ['Always beside the figure it belongs to, never on its own.', 'Colour does not say good or bad. Put that in words.', 'In a table, pass scale if rows will be compared, and leave it out if only the shape matters.', honest],
};
