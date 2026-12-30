import type { Spec } from './types.ts';

export const pagination: Spec = {
  name: 'Pagination', status: 'built',
  purpose: 'Moves through a long list a page at a time.',
  useWhen: ['More than about 50 records that people look through or come back to.', 'With look="more", a feed or a gallery that people browse and never need to return to a place in.'],
  avoidWhen: [
    { when: 'Everything fits on one page.', use: 'ListRow' },
    { when: 'It moves between steps of a task.', use: 'Stepper' },
    { when: 'It moves between days or months.', use: 'ButtonGroup' },
  ],
  variants: [
    { name: 'pages', use: 'The default. Numbers, and how much of the list is showing.' },
    { name: 'more', use: 'One button that adds the next ones below: Show 25 more.' },
  ],
  states: [
    { name: 'default', behaviour: 'On the left, 26 to 50 of 312 invoices. On the right, the arrows and up to seven places. This page sits on a tile.' },
    { name: 'first and last page', behaviour: 'The arrow that leads nowhere is muted.' },
    { name: 'many pages', behaviour: 'The first, the last and the ones beside this page. A gap in between, which opens a field to go to any page.' },
    { name: 'loading', behaviour: 'The tile moves at once and the old rows stay, muted, until the new ones arrive.' },
    { name: 'one page', behaviour: 'Only the count is shown. No numbers.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { state: 'one page' },
    error: { page: 'It goes back to the page it was on. Say why in an Alert above the list.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves through the arrows and pages.' }, { keys: ['Enter'], does: 'Goes to the page. On the gap, opens a field for any page.' }, { keys: ['Esc'], does: 'Closes that field.' }],
  props: [
    { name: 'page', type: 'number', required: true, note: 'The one that is showing. The first is 1. With more, how many pages have been added.' },
    { name: 'total', type: 'number', required: true, note: 'How many things there are in all, not how many pages.' },
    { name: 'noun', type: 'string', required: true, note: 'What they are, for the count: invoices.' },
    { name: 'onChange', type: '(page: number) => void | Promise<void>', required: true, note: 'Return a promise and it shows that the page is loading.' },
    { name: 'perPage', type: 'number', default: '25', note: 'How many on each page.' },
    { name: 'href', type: '(page: number) => string', note: 'The address of a page, so each can be shared and opened in a new tab.' },
    { name: 'look', type: "'pages' | 'more'", default: "'pages'", note: 'more adds to the list and does not replace it.' },
  ],
  tokens: ['border.card', 'border.focus', 'color.action', 'color.canvas', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.sunken', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.leaveSmall', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.card', 'radius.control', 'radius.sheet', 'shadow.overlay', 'size.controlMd', 'size.iconLg', 'space.group', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.button', 'text.small'],
  usage: `<Pagination
  page={page}
  total={312}
  noun="invoices"
  onChange={setPage}
  href={(n) => \`/invoices?page=\${n}\`}
/>`,
  examples: [
    { title: 'Adding to a feed', code: `<Pagination
  look="more"
  page={shown}
  total={86}
  noun="photos"
  perPage={12}
  onChange={loadMore}
/>` },
  ],
  wrong: { code: `<Pagination page={1} total={8} noun="people" onChange={setPage} perPage={5} />`, why: 'Eight people over two pages. The list would have fitted.', instead: `<Card inset="none">
  <List label="People">{rows}</List>
</Card>` },
  accessibility: ['A navigation landmark named after noun: Pages of invoices.', 'Each number is read as Page 3, and this one is marked as current.', 'After a change the new range is announced, and focus stays on the control.', 'With more, focus goes to the first new item.'],
  motion: ['The tile slides from one number to the next, and the figures in the count roll.', 'With more, new rows open below in one movement. What people were reading does not shift.'],
  responsive: ['On a phone the numbers go: Previous, Page 2 of 13, Next, each 44 high.', 'In an app, use more. Lists there load as people reach the end.'],
  performance: ['Fetch the next page when someone hovers over its number.', 'Keep the old rows until the new ones are ready, so the page does not jump.'],
  notesForAI: ['Keep the page in the address, so Back returns to it.', 'A change of filter or sorting goes back to page 1.', 'Never load without end on a page that has a footer. People cannot reach it.', 'After a change of page, scroll to the top of the list, not of the page.'],
};
