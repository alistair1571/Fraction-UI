import type { Spec } from './types.ts';

export const metricCard: Spec = {
  name: 'MetricCard', status: 'built',
  purpose: 'One figure that matters, how it has changed, and where it is heading.',
  useWhen: ['Someone checks the same figure every day or week, and would act on it.'],
  avoidWhen: [
    { when: 'It is one of many facts about a thing.', use: 'DetailsList' },
    { when: 'Figures are compared across several things.', use: 'Table' },
    { when: 'It is how far something has got.', use: 'Progress' },
  ],
  variants: [
    { name: 'figure', use: 'The default. A name, a figure and its change.' },
    { name: 'with a trend', use: 'With trend. A thin line across the bottom.' },
    { name: 'live', use: 'With live. A figure that keeps changing while people watch, and that they can pause.' },
  ],
  states: [
    { name: 'default', behaviour: 'The name muted, the figure large in the plain face with even digits, then the change in words.' },
    { name: 'better or worse', behaviour: 'The change takes the positive or negative colour, with an arrow. The figure stays in the ink colour.' },
    { name: 'no change', behaviour: 'Says so in the muted colour: Same as last week.' },
    { name: 'pointing at the trend', behaviour: 'A dot follows the line. The figure and the change show that day, then go back.' },
    { name: 'loading', behaviour: 'The name stays, and a grey line takes the place of the figure.' },
    { name: 'not known', behaviour: 'A dash, with the reason under it: No sales yet this week.' },
    { name: 'live', behaviour: 'A small green dot and the word Live beside the name. The digits that change roll, and the others stay still.' },
    { name: 'paused', behaviour: 'The dot goes grey, and it says when it was paused. New figures wait.' },
    { name: 'cut off', behaviour: 'With live.cut. The last figure stays, muted, with the time it arrived. It never drops to zero.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { state: 'not known' },
    error: { state: 'not known' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the card, if it opens something, and to the trend.' }, { keys: ['←', '→'], does: 'On the trend, reads the one before or after.' }, { keys: ['Enter'], does: 'On Pause, holds the figure still, or carries on.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'What it is, in two or three words: Sales this week.' },
    { name: 'value', type: 'string | null', required: true, note: 'As it should be read, with its unit: £4,210. null is not known.' },
    { name: 'change', type: "{ text: string; way: 'up' | 'down' | 'same'; good?: boolean }", note: 'text says since when: 12% more than last week. Leave out good if it is neither.' },
    { name: 'trend', type: '{ label: string; value: number; shown: string }[]', note: 'Oldest first. label is the day and shown is the figure as text.' },
    { name: 'note', type: 'string', note: 'Under the figure, in place of a change.' },
    { name: 'href', type: 'string', note: 'Where the figure is explained. The whole card can be pressed.' },
    { name: 'loading', type: 'boolean', default: 'false', note: 'Before the figure arrives.' },
    { name: 'live', type: '{ since: string; paused?: boolean; cut?: boolean; onPause: (paused: boolean) => void }', note: 'since is the time the last figure arrived: 14:32. Set cut when no more are coming through. People can always pause it.' },
  ],
  tokens: ['border.card', 'border.focus', 'color.data1', 'color.dataRest', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.positive', 'color.sunken', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.moveFast', 'motion.touch', 'radius.card', 'radius.tag', 'shadow.card', 'size.row', 'space.inset', 'space.pair', 'space.tight', 'text.caption', 'text.figure', 'text.small'],
  usage: `<MetricCard
  label="Sales this week"
  value="£4,210"
  change={{ text: '12% more than last week', way: 'up', good: true }}
  trend={lastTwelveWeeks}
  href="/sales"
/>`,
  examples: [
    { title: 'When less is better', code: `<MetricCard
  label="Late deliveries"
  value="3"
  change={{ text: '2 fewer than last week', way: 'down', good: true }}
/>` },
    { title: 'Nothing to show yet', code: `<MetricCard label="Sales this week" value={null} note="No sales yet this week" />` },
    { title: 'A live figure', code: `<MetricCard
  label="Orders today"
  value={orders}
  trend={lastHour}
  live={{ since, paused, onPause: setPaused }}
/>` },
  ],
  wrong: { code: `<Stack direction="row" gap="group">
  <MetricCard label="Users" value="1,204" />
  <MetricCard label="Sessions" value="8,310" />
  <MetricCard label="Projects" value="42" />
  <MetricCard label="Uptime" value="99.9%" />
</Stack>`, why: 'Four figures with nothing to compare them with. Nobody can tell if they are good, or what to do.', instead: `<MetricCard label="Late deliveries" value="3" change={{ text: '2 fewer than last week', way: 'down', good: true }} href="/deliveries" />` },
  accessibility: ['Read in one go: Sales this week, £4,210, 12% more than last week.', 'Better or worse is in the words and the arrow, never only the colour.', 'The trend is described in one sentence, and its points can be reached with the arrow keys.'],
  motion: ['The digits roll when the figure changes, and never on opening the page.', 'The dot glides along the line after the pointer, and the figure rolls with it.', 'A new point draws the line on by one step.', 'On a live figure only the digits that changed roll, up for more and down for less. The dot does not pulse.'],
  responsive: ['Cards sit in a row of up to three, and go one under another on a phone.', 'A long figure gets smaller before it breaks.'],
  performance: ['The trend is one small drawing. About 60 points at most.'],
  notesForAI: ['One to three on a page. If there are more, choose.', 'Every one has a change, or a reason that it does not.', 'good is about the person, not the direction. Fewer late deliveries is good.', 'Never make up a figure or a change. Ask for the source.', 'No icon, and no coloured background.', 'live is only for something that truly changes by the minute, and only one on a page. Two moving figures fight for the eye.', 'Not for prices that are delayed. Say when they are from instead.'],
};
