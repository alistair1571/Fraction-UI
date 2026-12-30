import { chartProps as c, honest } from './chart.ts';
import type { Spec } from './types.ts';

export const gauge: Spec = {
  name: 'Gauge', status: 'built',
  purpose: 'One reading, and whether it is where it should be.',
  useWhen: ['A figure has a lowest, a highest and a range that is right: temperature, pressure, a score.', 'People glance at it and act when it is wrong.'],
  avoidWhen: [
    { when: 'It is how far something has got.', use: 'Progress' },
    { when: 'There is no right range.', use: 'MetricCard' },
    { when: 'What matters is how it changed.', use: 'LineChart' },
  ],
  variants: [
    { name: 'arc', use: 'The default. Three quarters of a ring with the figure in the middle.' },
    { name: 'line', use: 'With line. The same on one line, for a list of readings.' },
  ],
  states: [
    { name: 'as it should be', behaviour: 'The right range is a thicker part of the line. The mark sits on it, in the ink colour, with the words under the figure.' },
    { name: 'outside', behaviour: 'The mark and the words turn to caution, with an icon: 6° above normal.' },
    { name: 'far outside', behaviour: 'With danger, past that amount they turn negative.' },
    { name: 'off the scale', behaviour: 'The mark stops at the end. The figure still says the true amount.' },
    { name: 'not known', behaviour: 'No mark. A dash, with the reason from empty.' },
  ],
  required: {
    loading: { page: 'Put a Skeleton in its place.' },
    empty: { state: 'not known' },
    error: { state: 'not known' },
  },
  keyboard: 'It takes no keys. Nothing in it can be pressed.',
  props: [
    c.label,
    { name: 'value', type: 'number | null', required: true, note: 'The reading. null is not known.' },
    { name: 'min', type: 'number', required: true, note: 'The left end.' },
    { name: 'max', type: 'number', required: true, note: 'The right end.' },
    { name: 'good', type: '[number, number]', required: true, note: 'Where it should be.' },
    { name: 'danger', type: '[number, number]', note: 'Below the first or above the second, it is serious.' },
    { name: 'says', type: 'string', required: true, note: 'What the reading means, in words: Normal, or 6° above normal.' },
    c.show,
    { name: 'line', type: 'boolean', default: 'false', note: 'On one line.' },
    c.empty,
  ],
  tokens: ['border.divider', 'border.focus', 'color.caution', 'color.data1', 'color.data2', 'color.data3', 'color.data4', 'color.data5', 'color.dataRest', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.move', 'motion.moveFast', 'radius.button', 'radius.tag', 'shadow.overlay', 'size.controlSm', 'size.iconMd', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.caption', 'text.figure', 'text.micro', 'text.small', 'text.strong'],
  usage: `<Gauge
  label="Hot water tank"
  value={62}
  min={20}
  max={90}
  good={[55, 70]}
  says="Normal"
  show={degrees}
/>`,
  examples: [{ title: 'Too hot', code: `<Gauge
  label="Hot water tank"
  value={76}
  min={20}
  max={90}
  good={[55, 70]}
  danger={[45, 80]}
  says="6° above normal"
  show={degrees}
/>` }],
  wrong: { code: `<Gauge label="Sales" value={4210} min={0} max={10000} />`, why: 'Nothing says where sales should be, so the dial has no meaning. 10,000 was made up to fill it.', instead: `<MetricCard label="Sales this week" value="£4,210" change={{ text: '12% more than last week', way: 'up', good: true }} />` },
  accessibility: ['Read as a meter: Hot water tank, 62 degrees, normal, between 20 and 90.', 'Good or not is in the words and the icon, never only the colour.', 'A change into caution is announced once. Small changes are not.'],
  motion: ['The mark travels along the line to the new reading, and the figure rolls.', 'The colour changes as it crosses out of the range.', 'With reduced motion the mark is moved with a short fade.'],
  responsive: ['The arc is 140 to 200 wide.', 'Three or more readings use line, one under another.'],
  performance: ['One drawing. Update it once a second at most.'],
  notesForAI: ['The good range must come from someone who knows. Never guess what is normal.', 'No red, amber and green bands. Only the range that is right is marked.', 'No needle.', honest],
};
