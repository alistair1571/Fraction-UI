import { chartProps as c, chartReading, chartStates, honest } from './chart.ts';
import type { Spec } from './types.ts';

export const lineChart: Spec = {
  name: 'LineChart', status: 'built',
  purpose: 'How one to five things changed over time.',
  useWhen: ['The shape of the change is the point: rising, falling, or repeating.', 'There are at least six moments to join.'],
  avoidWhen: [
    { when: 'There are fewer than six moments, or they are not in order.', use: 'BarChart' },
    { when: 'Only the latest figure matters.', use: 'MetricCard' },
    { when: 'It sits inside a row or a sentence.', use: 'Sparkline' },
    { when: 'People need the exact figures.', use: 'Table' },
  ],
  variants: [
    { name: 'lines', use: 'The default. Up to five, each named at its end.' },
    { name: 'filled', use: 'With filled, for one line that is an amount. The scale then starts at zero.' },
    { name: 'with a part picked', use: 'With picked, for a hundred moments or more. The whole line sits small below, with a frame to drag.' },
    { name: 'with places to stop', use: 'With stops. What was true at each is under the chart, and Play goes through them. For a model that is learning, what it could write by then.' },
  ],
  states: [
    { name: 'default', behaviour: 'Lines 2 thick over hairlines. The scale is on the left, in round numbers, with four or five steps.' },
    { name: 'pointing', behaviour: 'An upright line snaps to the nearest moment, with a dot on each line. One small panel lists every figure there.' },
    { name: 'pointing at a name', behaviour: 'The other lines fade back.' },
    { name: 'a line put away', behaviour: 'Pressing its name in the key hides it, and the scale settles to what is left. The others keep their colour.' },
    { name: 'a gap', behaviour: 'null leaves a gap. It is never joined across as if it were known.' },
    { name: 'an estimate', behaviour: 'From estimateFrom on, the line is dashed, and the panel says Estimate.' },
    { name: 'a stop chosen', behaviour: 'The line stays dark up to it and goes pale after it. The words below change to what was true then. At rest it is the last one.' },
    { name: 'dragging the mark', behaviour: 'The mark follows the finger along the line, reads out the figure, and settles on the nearest stop.' },
    { name: 'playing', behaviour: 'It goes from the first stop to the last, and waits at each long enough to read it.' },
    ...chartStates,
    { name: 'default', behaviour: 'A Segmented Control above the chart at the end. The sentence at the top is about the span that shows.' },
    { name: 'changing', behaviour: 'The line bends into its new shape and the scale settles with it. The names under it fade across.' },
    { name: 'fetching', behaviour: 'The old line stays, muted. Nothing turns grey or jumps.' },
    { name: 'nothing in it', behaviour: 'The scale and the control stay, with one line in the middle: No orders in these 7 days.' },
    { name: 'only just begun', behaviour: 'A span longer than there are figures for says since when: Since 4 March.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { state: 'empty' },
    error: { page: 'Put an Alert with Try again in its place. If a new span fails it goes back to the old one, so say why beside it.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the names, then the chart, then the frame.' }, { keys: ['←', '→'], does: 'The moment before or after.' }, { keys: ['Home', 'End'], does: 'The first or the latest.' }, { keys: ['Escape'], does: 'Puts the panel away.' }],
  props: [
    c.label, c.summary,
    { name: 'at', type: 'string[]', required: true, note: 'The moments, oldest first, as they should be read: January.' },
    { name: 'lines', type: '{ name: string; values: (number | null)[] }[]', required: true, note: 'One value for each moment. The first is gold, then slate, clay, green and plum.' },
    c.show,
    { name: 'filled', type: 'boolean', default: 'false', note: 'A faint fill under a single line.' },
    { name: 'target', type: '{ name: string; value: number }', note: 'A dashed line right across, with its name and amount.' },
    { name: 'estimateFrom', type: 'number', note: 'The place in at where knowing stops and estimating starts.' },
    { name: 'picked', type: '[number, number]', note: 'The first and last place shown. Adds the small line below.' },
    { name: 'onPick', type: '(picked: [number, number]) => void', note: 'Called while the frame is dragged.' },
    { name: 'stops', type: '{ at: number; title: string; text?: string; picture?: ReactNode }[]', note: 'Two to six places on the line, by their place in at. Adds the marks, the words under the chart and Play. Not with picked.' },
    c.loading, c.empty,
    { name: 'spans', type: '{ id: string; label: string }[]', note: 'Two to five, shortest first: 7 days, 30 days, 12 months. Not with picked.' },
    { name: 'span', type: 'string', note: 'The one that is showing.' },
    { name: 'onSpan', type: '(id: string) => void | Promise<void>', note: 'Fetch the figures for it. Return a promise and the old line stays, muted, until they are here.' },
  ],
  tokens: ['border.card', 'border.control', 'border.divider', 'border.focus', 'color.action', 'color.controlLine', 'color.data1', 'color.data2', 'color.data3', 'color.data4', 'color.data5', 'color.dataRest', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.onAction', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.effectSlow', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.card', 'radius.tag', 'shadow.overlay', 'size.controlSm', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.body', 'text.button', 'text.caption', 'text.micro', 'text.small', 'text.strong'],
  usage: `<LineChart
  label="Sales each month"
  summary="Derby rose from £2,200 to £4,210 in a year, and passed Matlock in June"
  at={months}
  lines={[{ name: 'Derby', values: derby }, { name: 'Matlock', values: matlock }]}
  show={pounds}
/>`,
  examples: [
    { title: 'A target and an estimate', code: `<LineChart
  label="Savings"
  summary="On course to reach the £20,000 goal in October"
  at={months}
  lines={[{ name: 'Saved', values: saved }]}
  estimateFrom={8}
  target={{ name: 'Goal', value: 20000 }}
  show={pounds}
  filled
/>` },
    { title: 'A year of days, with a part picked', code: `<LineChart
  label="Visitors each day"
  summary="Busiest in July, at about 900 a day"
  at={days}
  lines={[{ name: 'Visitors', values: visitors }]}
  picked={picked}
  onPick={setPicked}
/>` },
    { title: 'A model that is learning, and what it could write by then', code: `<LineChart
  label="Mistakes in every hundred words"
  summary="Mistakes fell from 61 to 4 in 12,000 rounds of training"
  at={rounds}
  lines={[{ name: 'Mistakes', values: mistakes }]}
  stops={[
    { at: 0, title: 'Before', text: 'the the boat of is of' },
    { at: 12, title: 'After 3,000 rounds', text: 'The boat is the harbour at' },
    { at: 48, title: 'After 12,000 rounds', text: 'The boat is back in the harbour by six.' },
  ]}
/>` },
    { title: 'How far back', code: `<LineChart
  label="Orders"
  summary="Orders are up by a fifth on the 30 days before."
  at={days}
  lines={[{ name: 'Orders', values }]}
  show={String}
  spans={[{ id: '7', label: '7 days' }, { id: '30', label: '30 days' }, { id: '365', label: '12 months' }]}
  span={span}
  onSpan={setSpan}
/>` },
  ],
  wrong: { code: `<LineChart label="Users and revenue" lines={[{ name: 'Users', values: users }, { name: 'Revenue', values: revenue }]} />`, why: 'People and pounds share one scale. One of the lines is flat along the bottom, and where they cross means nothing.', instead: `<Stack gap="section">
  <LineChart label="Users each month" summary="Users doubled in a year" at={months} lines={[{ name: 'Users', values: users }]} />
  <LineChart label="Revenue each month" summary="Revenue rose by a third" at={months} lines={[{ name: 'Revenue', values: revenue }]} show={pounds} />
</Stack>` },
  accessibility: [...chartReading, 'Every line is named at its end, so colour is never the only way to tell them apart.', 'The frame is two handles that take the arrow keys.'],
  motion: ['Lines move to their new shape when the figures change, and never draw themselves on opening the page.', 'The upright line and its dots glide after the pointer. The figures in the panel change at once.', 'When a line is put away the scale settles, and everything moves with it as one.', 'The mark travels along the line itself, not straight across. Words that are at both stops stay, or slide to where they are now, and the rest are replaced.', 'With reduced motion the new shape fades in, and the mark goes at once.', 'The line moves as one shape in 500 milliseconds.', 'With reduced motion one line fades into the other.'],
  responsive: ['Fills the width it is given, and keeps its height.', 'With less width it shows fewer moments along the bottom. Names never overlap or tilt.', 'On a phone, names move from the ends of the lines to a key above, and a finger held on the chart moves the upright line.'],
  performance: ['Good to about 1,000 moments. Above that, send one figure for each day or week.'],
  notesForAI: ['Two measures with different units are two charts, never two scales on one.', 'More than five lines: show the ones that matter and add the rest up as Others.', 'The scale does not have to start at zero, unless it is filled.', 'The summary says what it means, not what it is. Work it out from the figures.', 'stops are not only for models: a price and what was in the news, a garden and its pictures. text and picture are what was really there at that moment. For a model, what it really wrote.', 'With stops, one line, or two at most. Without anything to say at them, leave them out.', honest, 'Write a summary for every span. One that is wrong after a press is worse than none.', 'If several charts share a page, put one control above all of them and leave spans out.', 'Say 30 days, not 30D or 1M.', 'Days with nothing are 0 if the shop was open, and null if it is not known.'],
};
