import { chartProps as c, chartReading, honest } from './chart.ts';
import type { Spec } from './types.ts';

export const splitBar: Spec = {
  name: 'SplitBar', status: 'built',
  purpose: 'How a whole divides, on one line.',
  useWhen: ['Space is short: in a card, a list or a sheet.', 'Several wholes are compared, one line under another.'],
  avoidWhen: [
    { when: 'It is how far something has got.', use: 'Progress' },
    { when: 'The total is the headline.', use: 'DonutChart' },
    { when: 'There are more than five parts.', use: 'Treemap' },
  ],
  variants: [
    { name: 'thin', use: 'The default. A line of 4 with the names and amounts below.' },
    { name: 'tall', use: 'With tall. 28 high, with each share written inside its part.' },
  ],
  states: [
    { name: 'default', behaviour: 'Parts in the order given, with round ends and small gaps.' },
    { name: 'pointing', behaviour: 'The part and its name stay, and the others fade back.' },
    { name: 'a narrow part', behaviour: 'A share that does not fit is left out of the bar. It is always in the key.' },
    { name: 'a part at zero', behaviour: 'Draws nothing, and stays in the key.' },
    { name: 'with room left', behaviour: 'With of, the rest of the line is grey: 38 GB of 50 GB used.' },
    { name: 'loading', behaviour: 'A Skeleton in the same place.' },
    { name: 'empty', behaviour: 'One muted line: No figures yet.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { state: 'empty' },
    error: { page: 'Put an Alert with Try again in its place.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the bar.' }, { keys: ['←', '→'], does: 'The part before or after.' }],
  props: [
    c.label, c.summary,
    { name: 'parts', type: '{ name: string; value: number; colour?: 1 | 2 | 3 | 4 | 5 }[]', required: true, note: 'Two to five, in an order that means something.' },
    { name: 'of', type: 'number', note: 'The full amount, when the parts do not fill it.' },
    c.show,
    { name: 'tall', type: 'boolean', default: 'false', note: 'For a bar that is the main thing in its card.' },
    c.loading,
  ],
  tokens: ['border.divider', 'border.focus', 'color.data1', 'color.data2', 'color.data3', 'color.data4', 'color.data5', 'color.dataRest', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.onData1', 'color.onData2', 'color.onData3', 'color.onData4', 'color.onData5', 'color.sunken', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.move', 'motion.moveFast', 'radius.button', 'radius.tag', 'shadow.overlay', 'size.controlSm', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.caption', 'text.micro', 'text.small', 'text.strong'],
  usage: `<SplitBar
  label="Storage"
  summary="38 of 50 GB used, most of it photos"
  parts={[{ name: 'Photos', value: 24 }, { name: 'Plans', value: 9 }, { name: 'Messages', value: 5 }]}
  of={50}
  show={gigabytes}
/>`,
  examples: [{ title: 'The main thing in its card', code: `<SplitBar
  label="How people paid"
  summary="Two in three pay by card"
  parts={payments}
  tall
/>` }],
  wrong: { code: `<SplitBar label="Profile" parts={[{ name: 'Done', value: 60 }]} of={100} />`, why: 'One part of a whole is progress, and Progress says so to people who cannot see it.', instead: `<Progress label="Profile" value={60} />` },
  accessibility: [...chartReading, 'Names and amounts are always in the key. A share inside a part is a repeat, and is not read twice.'],
  motion: ['The lines between the parts slide when the amounts change, so one part grows as its neighbour gives way.', 'With reduced motion the new parts fade in.'],
  responsive: ['Fills the width. The key wraps onto more lines.', 'Tall never goes above 28.'],
  performance: ['Plain boxes, with no drawing library.'],
  notesForAI: ['Compare several wholes by stacking them in the same order with the same colours.', 'Parts must belong to one whole.', honest],
};
