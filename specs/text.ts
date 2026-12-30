import type { Spec } from './types.ts';

export const text: Spec = {
  name: 'Text', status: 'built',
  purpose: 'All words on screen. Picks a style by its job, so size, weight and line height are never set by hand.',
  useWhen: ['Showing any text that is not already the label of another component.', 'Showing an amount, with numeric so digits line up.'],
  avoidWhen: [
    { when: 'The words take people somewhere.', use: 'Link' },
    { when: 'The words do something, such as Retry or Skip.', use: 'Button' },
    { when: 'It is a title with a value beside it.', use: 'ListRow' },
  ],
  variants: [
    { name: 'display', use: 'The headline of a page or a key moment. Once at most.' },
    { name: 'figure', use: 'The number a screen or card is about. Always numeric.' },
    { name: 'figureLg', use: 'A figure on a website, such as a price. Always numeric.' },
    { name: 'figureXl', use: 'The one figure a page of a website turns on. Once at most.' },
    { name: 'title', use: 'Screen or page title.' },
    { name: 'subtitle', use: 'A heading inside long writing, or a quote in it.' },
    { name: 'heading', use: 'Card and section headlines.' },
    { name: 'section', use: 'Label for a group.' },
    { name: 'lead', use: 'Long reading: an article, and the sentence under a headline.' },
    { name: 'body', use: 'Sentences in an interface. The default.' },
    { name: 'small', use: 'Supporting paragraphs inside cards.' },
    { name: 'strong', use: 'Row titles, field labels and emphasis.' },
    { name: 'caption', use: 'Supporting lines, sources and dates.' },
    { name: 'micro', use: 'Tags and chart axes.' },
  ],
  states: [
    { name: 'default', behaviour: 'Ink on whatever surface it sits on.' },
    { name: 'truncated', behaviour: 'With lines set, ends in an ellipsis. The full text stays available to screen readers.' },
    { name: 'rolling', behaviour: 'With whenChanged roll, what is the same stays put. Digits that changed roll, up for more and down for less. Letters that two short words share slide to their new places.' },
    { name: 'line by line', behaviour: 'With whenChanged lines the old title fades, and each line of the new one rises from behind its own baseline. Going back, they come down.' },
    { name: 'changing fast', behaviour: 'It goes straight to the last value, and does not queue.' },
  ],
  required: {
    loading: { page: 'Use SkeletonLine in its place.' },
    empty: { page: 'Leave it out, or write what is missing.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: 'It takes no keys. Nothing in it can be pressed.',
  props: [
    { name: 'children', type: 'ReactNode', required: true, note: 'The words. May contain Link.' },
    { name: 'kind', type: "'display' | 'figure' | 'figureLg' | 'figureXl' | 'title' | 'subtitle' | 'heading' | 'section' | 'lead' | 'body' | 'small' | 'strong' | 'caption' | 'micro'", default: "'body'", note: 'The job the text does.' },
    { name: 'tone', type: "'default' | 'muted' | 'positive' | 'negative' | 'caution' | 'onAction'", default: "'default'", note: 'Meaning, not decoration.' },
    { name: 'numeric', type: 'boolean', default: 'false', note: 'Equal-width digits, for amounts and counts.' },
    { name: 'level', type: '1 | 2 | 3 | 4 | 5 | 6', note: 'Makes it a real heading: h1 to h6 on web, the header role on native.' },
    { name: 'lines', type: 'number', note: 'Most lines to show before truncating.' },
    { name: 'align', type: "'start' | 'center' | 'end'", default: "'start'", note: 'Use end for amounts in a column.' },
    { name: 'whenChanged', type: "'roll' | 'lines'", note: 'How new words take the place of the old. roll keeps what is the same and rolls the rest. lines brings them in a line at a time. Without it they change at once.' },
  ],
  tokens: ['color.caution', 'color.ink', 'color.inkMuted', 'color.negative', 'color.onAction', 'color.positive', 'text.body', 'text.caption', 'text.display', 'text.figure', 'text.figureLg', 'text.figureXl', 'text.heading', 'text.lead', 'text.micro', 'text.section', 'text.small', 'text.strong', 'text.subtitle', 'text.title'],
  usage: `<Text kind="title" level={1}>Deliveries</Text>`,
  examples: [
    { title: 'Title and its detail', code: `<Stack gap="pair">
  <Text kind="heading" level={2}>Thursday</Text>
  <Text kind="caption" tone="muted">14 drops, first at 07:30</Text>
</Stack>` },
    { title: 'A change, with a sign as well as a colour', code: `<Text kind="strong" tone="positive" numeric>+£120.00</Text>` },
    { title: 'A figure that changes', code: `<Text kind="figureLg" whenChanged="roll">{total}</Text>` },
    { title: 'The title of a step', code: `<Text kind="title" level={1} whenChanged="lines">
  {questions[step]}
</Text>` },
  ],
  wrong: { code: `<Text kind="heading">£4,210</Text>`, why: 'A style chosen for its size. Use figure if the card is about this number, or strong with numeric if it is not.', instead: `<Text kind="figure" numeric>£4,210</Text>` },
  accessibility: ['Set level on every heading, in order, without skipping. Style and level are separate on purpose.', 'positive, negative and caution need a sign, word or icon too. Colour alone is not enough.', 'Text grows with the system text size. Never cap it or fix the height of its container.'],
  motion: ['Text is there when the page opens. It does not fade or slide in, and a figure never counts up from nothing.', 'With roll the first letter goes first and the others follow, over a tenth of a second in all.', 'With lines each one starts 40 milliseconds after the one before, and the whole title is in within half a second.', 'With reduced motion the new words fade in as one.'],
  responsive: ['display, title and the two large figures step down below 600 wide. Under a finger, heading, section, body, small and strong are a step larger, so that they read at arm’s length and a phone does not zoom in on an input. Reading text is held to about 65 characters a line.'],
  performance: ['Static until its words change. Safe to render in long lists.'],
  notesForAI: ['Never import Text from react-native or use bare p, span or h1 tags in a screen.', 'figureLg, figureXl, subtitle and lead are for websites and long writing. An app screen uses figure, title and heading.', 'If no kind fits, the hierarchy is probably wrong. Do not add a size.', 'Do not put a small capitals label above every heading. A heading that needs one should be rewritten.', 'roll is for a figure that changes because of what somebody did, or because it is live, and for words of one or two only. MetricCard, Basket and Countdown have it already.', 'lines is for the title of a step: setting up, a set of questions, the end of a payment. One on a screen, never the title of a page or a Hero. What is under it changes with a plain fade.'],
};
