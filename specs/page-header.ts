import type { Spec } from './types.ts';

export const pageHeader: Spec = {
  name: 'PageHeader', status: 'built',
  purpose: 'The top of a page: its title, where it sits and the main thing to do.',
  useWhen: ['Every page inside an app, once.'],
  avoidWhen: [
    { when: 'It is a part of a page.', use: 'Text' },
    { when: 'It is the top of one group.', use: 'Card' },
    { when: 'It is a panel over the page.', use: 'Sheet' },
  ],
  variants: [
    { name: 'default', use: 'A title, and the actions at the end of its line.' },
    { name: 'deeper page', use: 'With crumbs. Where it sits, above the title.' },
    { name: 'with parts', use: 'With below. Tabs or a FilterToolbar, close under the title.' },
  ],
  states: [
    { name: 'at the top', behaviour: 'The title in serif at full size, then one line of detail.' },
    { name: 'scrolled', behaviour: 'With stays. A slim bar holds the title, small, and the main action. A hairline appears under it.' },
    { name: 'loading', behaviour: 'The title is there at once if it is known. A line holds its place if it is not.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { page: 'Use ErrorPage in place of the page.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves through the levels above, the actions and the parts. The title takes focus only after a change of page.' }],
  props: [
    { name: 'title', type: 'string', required: true, note: 'The name of the page or the thing, in words. It is the h1.' },
    { name: 'detail', type: 'string', note: 'One line under it. Dates and figures go here.' },
    { name: 'crumbs', type: '{ label: string; href: string }[]', note: 'The levels above. Draws a Breadcrumb.' },
    { name: 'status', type: 'ReactNode', note: 'One Badge beside the title.' },
    { name: 'actions', type: 'ReactNode', note: 'One main Button. A second and a Menu at most, before it.' },
    { name: 'below', type: 'ReactNode', note: 'Tabs or a FilterToolbar.' },
    { name: 'stays', type: 'boolean', default: 'false', note: 'Keeps the title and the action in view on a long page.' },
  ],
  tokens: ['border.divider', 'color.canvas', 'color.ink', 'color.inkMuted', 'color.line', 'color.sunken', 'radius.tag', 'size.controlLg', 'size.row', 'space.block', 'space.group', 'space.inset', 'space.pair', 'space.related', 'text.body', 'text.strong', 'text.title', 'motion.effect', 'motion.effectFast', 'motion.moveFast'],
  usage: `<PageHeader
  title="Mill Lane kitchen"
  detail="Started 4 March. 6 of 14 visits left."
  crumbs={[{ label: 'Projects', href: '/projects' }]}
  status={<Badge label="On time" tone="positive" />}
  actions={<Button label="Book a visit" onPress={book} />}
/>`,
  examples: [
    { title: 'With parts of the page', code: `<PageHeader
  title="Pier Studio"
  actions={<Menu label="More" about="Pier Studio" items={customerActions} />}
  below={partsOfCustomer}
  stays
/>` },
  ],
  wrong: { code: `<PageHeader title="Welcome back, Ada! 👋" detail="Here’s what’s happening with your business today." />`, why: 'Two lines that say nothing. The first thing people read should be the state of things.', instead: `<PageHeader title="Two orders to pack" detail="The courier comes at 16:00." />` },
  accessibility: ['The title is the only h1.', 'After a change of page, focus goes to it, so a screen reader says where people are.', 'The slim bar is hidden from screen readers, except for its button. The words are already on the page.'],
  motion: ['As the page scrolls, the big title leaves and the small one rises into the bar, tied to the scroll.', 'The main action moves to the bar without a gap in which it cannot be pressed.', 'When the title is edited, the new words cross over the old.'],
  responsive: ['On a phone the main action goes to the bottom of the screen as a wide Button, and the others go into a Menu at the top.', 'In an app the slim bar is the top bar, with the back button on the left.', 'Titles wrap. They are never cut off, except in the slim bar.'],
  performance: ['Tied to the scroll in the browser itself where it can, with no script on each frame.'],
  notesForAI: ['One on each page, and nothing above it but navigation.', 'The title is words. A figure in it goes in detail, because titles are serif.', 'One main Button. If there are two, one is not main.', 'No icon beside the title.'],
};
