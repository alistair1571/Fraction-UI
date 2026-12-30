import type { Spec } from './types.ts';

export const accordion: Spec = {
  name: 'Accordion', status: 'built',
  purpose: 'Folds away detail that only some people need.',
  useWhen: ['Questions and answers, where each person wants one or two.', 'Extra detail under a line that already makes sense without it.'],
  avoidWhen: [
    { when: 'Most people need to read it. Leave it open.', use: 'Text' },
    { when: 'They are views of the same thing.', use: 'Tabs' },
    { when: 'Each line leads to its own page.', use: 'ListRow' },
  ],
  variants: [
    { name: 'default', use: 'One box, split by hairlines. Inside a Card, Dialog or Sheet it is only the lines.' },
    { name: 'with values', use: 'A figure at the end of each line, so it can be read while closed.' },
    { name: 'questions', use: 'With title. A section of a website: what people really ask, and where to go if theirs is not there.' },
  ],
  states: [
    { name: 'closed', behaviour: 'The title and a chevron pointing down.' },
    { name: 'open', behaviour: 'The chevron turns up and the content sits underneath. Others stay as they were.' },
    { name: 'hover', behaviour: 'Web only. The chevron turns from the accent to ink.' },
    { name: 'focus', behaviour: 'Focus ring around the whole line on web.' },
    { name: 'finding', behaviour: 'With find. Only the questions with those words stay, with the words picked out. The rest fold away.' },
    { name: 'nothing found', behaviour: 'Says so, and shows more in its place.' },
    { name: 'opened by its address', behaviour: 'Web only, with title or find. A link to one question opens it and brings it into view.' },
  ],
  required: {
    loading: { page: 'Put a Skeleton in the part that waits.' },
    empty: { state: 'nothing found' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the next title, or into what is open.' }, { keys: ['Enter', 'Space'], does: 'Opens or closes it.' }],
  props: [
    { name: 'items', type: '{ title: string; value?: string; content: ReactNode }[]', required: true, note: 'The title is the question or the thing, in full.' },
    { name: 'level', type: '2 | 3 | 4', default: '3', note: 'Heading level of the titles, to match the page.' },
    { name: 'startOpen', type: 'number[]', default: '[]', note: 'Positions that start open, counted from 0.' },
    { name: 'title', type: 'string', note: 'The name of the section. Beside the questions on a wide screen, above them on a phone.' },
    { name: 'more', type: 'ReactNode', note: 'What to do if the answer is not there: a Link to people who can help.' },
    { name: 'find', type: 'boolean', default: 'false', note: 'A field that narrows them as people type. For 12 or more.' },
  ],
  tokens: ['border.card', 'border.divider', 'border.focus', 'color.accent', 'color.data1', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.move', 'motion.moveFast', 'radius.button', 'radius.card', 'size.iconMd', 'size.row', 'space.block', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.body', 'text.lead', 'text.small', 'text.strong', 'text.title'],
  usage: `<Accordion
  items={[
    { title: 'Can I change my delivery day?', content: <Text kind="small">Yes, until 18:00 the day before.</Text> },
    { title: 'What if I am out?', content: <Text kind="small">We leave it with a neighbour or bring it back the next day.</Text> },
  ]}
/>`,
  examples: [
    { title: 'What makes up a total', code: `<Accordion
  items={[
    { title: 'Materials', value: '£312.40', content: materials },
    { title: 'Labour', value: '£180.00', content: labour },
  ]}
/>` },
    { title: 'A section of questions', code: `<Accordion
  title="Before you ask"
  items={[
    {
      title: 'What if I have no till?',
      content: <Text kind="small">Write down what you sold.</Text>,
    },
    { title: 'What happens after 30 days?', value: '£29 a month', content: whatHappens },
  ]}
  more={<Link href="/contact">Ask Jo or Sam</Link>}
/>` },
  ],
  wrong: { code: `<Accordion items={[{ title: 'Cancellation fee', content: feeText }]} />`, why: 'A cost folded away where people will miss it. That is a trap, not a tidy page.', instead: `<Accordion
  items={[
    { title: 'How do I cancel?', value: 'Free until Friday', content: <Text kind="small">Open the booking and press Cancel booking.</Text> },
  ]}
/>` },
  accessibility: ['Each title is a button inside a heading, and says whether it is open.', 'Tab moves between titles. Enter or Space opens and closes.', 'Closed content cannot be reached by Tab or a screen reader. On the web, find in page still opens it.'],
  motion: ['Questions that do not match fold away and the rest close up, as one.', 'The panel opens with its height and the chevron turns with it. It closes the same way, faster.', 'With reduced motion it fades in.'],
  responsive: ['Always the full width of its container.', 'Lines are at least 48 high, and long titles wrap.'],
  performance: ['Content is drawn when first opened on native. On web it is always in the page, so search finds it.'],
  notesForAI: ['With title, only questions that customers have asked. Get them from the people who answer. Under four, write them into the page instead.', 'A price or a condition is in value, so it can be read without opening.', 'Never fold away a price, a condition or a warning people need before they decide. Explaining it again in an answer is fine.', 'Do not add a frequently asked questions section unless there are real questions.', 'Opening one does not close the others. People compare answers.'],
};
