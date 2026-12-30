import type { Spec } from './types.ts';

export const badge: Spec = {
  name: 'Badge', status: 'built',
  purpose: 'Marks the state of one thing in a word or two.',
  useWhen: ['A state that differs between items: Draft, Paid, Late.', 'Beside a title, or in a table column.'],
  avoidWhen: [
    { when: 'It can be pressed.', use: 'ChipGroup' },
    { when: 'It is in a ListRow. Use valueDetail or detailTone, which are quieter.', use: 'ListRow' },
    { when: 'It changes by itself, such as Online.', use: 'StatusDot' },
    { when: 'It counts what is new.', use: 'CountBadge' },
    { when: 'It needs a sentence.', use: 'Alert' },
  ],
  variants: [
    { name: 'muted', use: 'The default. A state that needs nothing: Draft, Archived.' },
    { name: 'positive', use: 'It went well: Paid.' },
    { name: 'caution', use: 'Look soon: Due today.' },
    { name: 'negative', use: 'Something is wrong: Late.' },
  ],
  states: [
    { name: 'default', behaviour: 'A word on a soft tag. Good is green, wrong is red, and the rest are sand.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: 'It takes no keys. Nothing in it can be pressed.',
  props: [
    { name: 'label', type: 'string', required: true, note: 'One or two words, sentence case.' },
    { name: 'tone', type: "'muted' | 'positive' | 'caution' | 'negative'", default: "'muted'", note: 'What the state means.' },
  ],
  tokens: ['color.caution', 'color.ink', 'color.negative', 'color.negativeSoft', 'color.positive', 'color.positiveSoft', 'color.soft', 'radius.tag', 'space.pair', 'space.tight', 'text.micro'],
  usage: `<Badge label="Late" tone="negative" />`,
  examples: [
    { title: 'Beside a title', code: `<Stack gap="related" direction="row" align="center">
  <Text kind="heading" level={2}>Invoice 1042</Text>
  <Badge label="Paid" tone="positive" />
</Stack>` },
  ],
  wrong: { code: `<Badge label="New" />
<Text kind="display" level={1}>Meet the future of deliveries</Text>`, why: 'A pill above the headline. It is on every generated landing page and tells nobody anything.', instead: `<Badge label="Due today" tone="caution" />` },
  accessibility: ['The word carries the meaning. The colour only repeats it.', 'Every tone meets 4.5:1 on its fill.', 'Read as plain text, in its place in the page.'],
  motion: ['None. It never pulses.'],
  responsive: ['Never wraps. If the words do not fit on one line, they are too long.'],
  performance: ['Plain text with a fill. No cost worth measuring.'],
  notesForAI: ['Leave it out when every item has the same state.', 'Not for counts, categories or decoration, and never above a headline.', 'Use the same word for the same state everywhere in the product.'],
};
