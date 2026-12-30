import type { Spec } from './types.ts';

export const tableOfContents: Spec = {
  name: 'TableOfContents', status: 'built', webOnly: true,
  purpose: 'Lists the headings of a long page beside it, and marks the one being read.',
  useWhen: ['A guide, a policy or an article with four or more headings.', 'Reference pages that people come to for one part.'],
  avoidWhen: [
    { when: 'It leads to other pages.', use: 'Sidebar' },
    { when: 'The page can show one part at a time.', use: 'Tabs' },
    { when: 'There are fewer than four headings.', use: 'Text' },
  ],
  variants: [
    { name: 'beside', use: 'The default, on a wide screen. It stays in view while the page scrolls.' },
    { name: 'bar', use: 'By itself on a narrow screen. One line at the top that opens the list.' },
  ],
  states: [
    { name: 'default', behaviour: 'A hairline down the left, with the headings beside it in the muted colour.' },
    { name: 'reading', behaviour: 'The part of the line beside the current heading is in the ink colour, and so is its name.' },
    { name: 'read', behaviour: 'The line above the current heading stays lightly filled, so people see how far they have come.' },
    { name: 'smaller headings', behaviour: 'Set in a little. Shown only under the part being read.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves through the headings.' }, { keys: ['Enter'], does: 'Goes to the heading, and focus with it.' }, { keys: ['Esc'], does: 'On a narrow screen, closes the list.' }],
  props: [
    { name: 'items', type: '{ id: string; label: string; under?: { id: string; label: string }[] }[]', required: true, note: 'The headings, with the id each has on the page.' },
    { name: 'label', type: 'string', default: "'On this page'", note: 'Shown above the list.' },
    { name: 'offset', type: 'number', default: '0', note: 'The height of a bar fixed to the top, so headings do not hide under it.' },
  ],
  tokens: ['border.divider', 'border.focus', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.surface', 'radius.tag', 'shadow.overlay', 'size.row', 'space.block', 'space.group', 'space.related', 'space.tight', 'text.small', 'text.strong', 'motion.effect', 'motion.effectFast', 'motion.enterSmall', 'motion.move', 'motion.moveFast'],
  usage: `<TableOfContents
  items={[
    { id: 'before', label: 'Before we arrive' },
    { id: 'day', label: 'On the day', under: [{ id: 'parking', label: 'Parking' }] },
    { id: 'after', label: 'Afterwards' },
    { id: 'price', label: 'What it costs' },
  ]}
/>`,
  examples: [
    { title: 'Under a fixed header', code: `<TableOfContents items={headings} offset={64} />` },
  ],
  wrong: { code: `<TableOfContents items={[{ id: 'top', label: 'Introduction' }, { id: 'more', label: 'More' }]} />`, why: 'Two headings on a short page. It takes a column to say what a glance would.', instead: `<Text kind="heading">What it costs</Text>` },
  accessibility: ['A navigation landmark with a name, and real links to the headings.', 'The current one is marked for screen readers. It is not announced while scrolling.', 'After a press, focus goes to the heading.'],
  motion: ['The dark part of the line travels and stretches to the next heading as people read, tied to the scroll and not to a timer.', 'Smaller headings open under the current one and close behind it.', 'A press scrolls there smoothly. With reduced motion it jumps.'],
  responsive: ['On a narrow screen it becomes a line at the top with the current heading, and a thin bar that fills as people read. A press opens the list.', 'Web only. In an app, long reading is split into screens.'],
  performance: ['Watches the headings and does no work on each scroll event.'],
  notesForAI: ['The ids must match the ids on the page. Build both from the same list.', 'Leave it out of marketing pages. It belongs to things people read.', 'Use the same words as the headings, shortened if they are long.'],
};
