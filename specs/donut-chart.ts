import { chartProps as c, chartReading, chartStates, honest } from './chart.ts';
import type { Spec } from './types.ts';

export const donutChart: Spec = {
  name: 'DonutChart', status: 'built',
  purpose: 'How a whole divides into three to five parts, with the total in the middle.',
  useWhen: ['The total matters as much as the parts, and the parts are clearly different in size.'],
  avoidWhen: [
    { when: 'Parts are close in size, or people compare them.', use: 'BarChart' },
    { when: 'There are only two parts.', use: 'WaffleChart' },
    { when: 'Space is short, or there are several wholes to compare.', use: 'SplitBar' },
    { when: 'There are many parts.', use: 'Treemap' },
  ],
  variants: [{ name: 'with its key', use: 'The default. Ring on the left, names and amounts on the right.' }],
  states: [
    { name: 'default', behaviour: 'A thin ring with gaps of 2, largest first from the top. The total and its name are in the middle.' },
    { name: 'pointing at a part or its name', behaviour: 'That part thickens and the others fade back. The middle shows its name, amount and share.' },
    { name: 'too many parts', behaviour: 'The five largest stay. The rest become one grey part called Others.' },
    ...chartStates,
  ],
  required: {
    loading: { state: 'loading' },
    empty: { state: 'empty' },
    error: { page: 'Put an Alert with Try again in its place.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the ring, or to the parts if they open something.' }, { keys: ['←', '→'], does: 'The part before or after.' }, { keys: ['Enter'], does: 'Opens the part.' }],
  props: [
    c.label, c.summary,
    { name: 'parts', type: '{ name: string; value: number; colour?: 1 | 2 | 3 | 4 | 5 }[]', required: true, note: 'In any order. Set colour when the same names are in other charts, so each keeps its own.' },
    { name: 'total', type: 'string', required: true, note: 'What the whole is called: Spent in March.' },
    c.show,
    { name: 'onPress', type: '(name: string) => void', note: 'Opens a part.' },
    c.loading, c.empty,
  ],
  tokens: ['border.divider', 'border.focus', 'color.data1', 'color.data2', 'color.data3', 'color.data4', 'color.data5', 'color.dataRest', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.moveFast', 'radius.button', 'radius.tag', 'shadow.overlay', 'size.controlSm', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.caption', 'text.figure', 'text.micro', 'text.small', 'text.strong'],
  usage: `<DonutChart
  label="Where the money went"
  summary="Materials took over half of the £8,200 spent in March"
  parts={spending}
  total="Spent in March"
  show={pounds}
/>`,
  examples: [{ title: 'Each part opens its own page', code: `<DonutChart
  label="Assets"
  summary="Property is two thirds of the total"
  parts={assets}
  total="Everything"
  show={pounds}
  onPress={openKind}
/>` }],
  wrong: { code: `<DonutChart label="Paid invoices" parts={[{ name: 'Paid', value: 92 }, { name: 'Not paid', value: 8 }]} />`, why: 'Two parts are one number. The ring takes a quarter of the screen to say 92%.', instead: `<MetricCard label="Paid on time" value="92%" change={{ text: '4 points more than last month', way: 'up', good: true }} />` },
  accessibility: [...chartReading, 'Names and amounts are always written beside the ring, in the same order as the parts.'],
  motion: ['Parts turn and stretch to their new share together, and the total rolls.', 'The part that is pointed at thickens, and the middle changes with a short fade.', 'With reduced motion only the fades stay.'],
  responsive: ['When it is narrower than about 360, the key goes below the ring.', 'The ring is never smaller than 140 or larger than 220.'],
  performance: ['One drawing of up to six arcs.'],
  notesForAI: ['Three to five parts, never two.', 'The parts must add up to a real whole. Shares that overlap are a Bar Chart.', 'Never a full pie, never tilted, never a part pulled out.', honest],
};
