import type { Spec } from './types.ts';

export const expandableText: Spec = {
  name: 'ExpandableText', status: 'built',
  purpose: 'Cuts long writing to a few lines, with a way to read the rest in place.',
  useWhen: ['Writing by other people, whose length you cannot know: reviews, descriptions, notes.'],
  avoidWhen: [
    { when: 'You wrote it. Make it shorter.', use: 'Text' },
    { when: 'It is several separate answers.', use: 'Accordion' },
    { when: 'It holds a price, a warning or terms. Show all of it.', use: 'Text' },
  ],
  variants: [
    { name: 'body', use: 'The default. Reading text.' },
    { name: 'small', use: 'Inside a card.' },
  ],
  states: [
    { name: 'short enough', behaviour: 'Plain text with no button.' },
    { name: 'cut', behaviour: 'Ends with … after lines, and Read more on its own line below.' },
    { name: 'open', behaviour: 'All of it, with Show less below.' },
  ],
  required: {
    loading: { page: 'Use SkeletonLine in its place.' },
    empty: { page: 'Leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: [{ keys: ['Enter', 'Space'], does: 'Shows the rest, or less. Focus stays on the button.' }],
  props: [
    { name: 'children', type: 'string', required: true, note: 'Plain writing. Blank lines make paragraphs.' },
    { name: 'about', type: 'string', required: true, note: 'What it is, read aloud after Read more: Ada’s review.' },
    { name: 'lines', type: 'number', default: '3', note: 'How many show at first.' },
    { name: 'kind', type: "'body' | 'small'", default: "'body'", note: 'As in Text.' },
  ],
  tokens: ['border.focus', 'color.focus', 'color.ink', 'radius.tag', 'space.pair', 'text.body', 'text.small', 'text.strong'],
  usage: `<ExpandableText about="Ada’s review">{review.words}</ExpandableText>`,
  examples: [
    { title: 'Inside a card', code: `<Card title="Notes from the site visit">
  <ExpandableText kind="small" lines={4} about="the notes">{visit.notes}</ExpandableText>
</Card>` },
  ],
  wrong: { code: `<ExpandableText about="the terms">You will be charged £45 every month until you cancel.</ExpandableText>`, why: 'The one line people must see could be the one that is cut.', instead: `<Text>You will be charged £45 every month until you cancel.</Text>` },
  accessibility: ['Screen readers get all of it from the start, and are told what the button does.', 'After Read more, focus stays on the button, which now says Show less.', 'Finding a word on the page only finds what is showing.'],
  motion: ['The text opens to its full height, from the line where people stopped reading.'],
  responsive: ['Cut by lines, so a narrow screen shows fewer words.'],
  performance: ['Measures itself once, and again when its width changes.'],
  notesForAI: ['Never on your own headlines, instructions or prices.', 'Two hidden lines or fewer are simply shown. Opening it must be worth a press.', 'In a list of reviews every one has the same lines.'],
};
