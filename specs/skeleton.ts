import type { Spec } from './types.ts';

export const skeleton: Spec = {
  name: 'Skeleton', status: 'built',
  purpose: 'Holds the place of content that is on its way, so nothing jumps when it arrives.',
  useWhen: ['The first load of a list, a figure or some text, when its shape is known.'],
  avoidWhen: [
    { when: 'The wait can be measured, or is always more than about ten seconds.', use: 'Progress' },
    { when: 'There is nothing to show.', use: 'EmptyState' },
    { when: 'A button is working. It shows that itself.', use: 'Button' },
  ],
  variants: [
    { name: 'rows', use: 'The default. As high as ListRow, with its hairlines.' },
    { name: 'text', use: 'Lines of body text, the last one shorter.' },
    { name: 'figure', use: 'One block the height of a figure.' },
  ],
  states: [
    { name: 'waiting', behaviour: 'Nothing for the first 300 milliseconds, so a quick load never flickers.' },
    { name: 'shown', behaviour: 'Blocks in the sunken colour, with a slow, faint pulse. No bright shimmer.' },
    { name: 'slow', behaviour: 'After five seconds the label appears as a line of muted text.' },
    { name: 'arrived', behaviour: 'With the content inside: each block moves to the length of the words it stands for. Then it fades and the words are there. Blocks with nothing to turn into only fade.' },
    { name: 'arrived at once', behaviour: 'The content shows with no blocks and no movement.' },
  ],
  required: {
    loading: { state: 'waiting' },
    empty: { page: 'Put an EmptyState in its place when nothing came.' },
    error: { page: 'Put an Alert in its place when it failed.' },
  },
  keyboard: 'It takes no keys. Nothing in it can be pressed.',
  props: [
    { name: 'label', type: 'string', required: true, note: 'What is loading: Loading invoices. Read aloud, and shown if it is slow.' },
    { name: 'shape', type: "'rows' | 'text' | 'figure'", default: "'rows'", note: 'What will take its place.' },
    { name: 'count', type: 'number', default: '3', note: 'How many rows or lines. Close to the real number if it is known.' },
    { name: 'picture', type: 'boolean', default: 'false', note: 'With rows, leaves room for an Avatar.' },
    { name: 'children', type: 'ReactNode', note: 'The content. Put it inside, and the blocks take its shape before they go.' },
    { name: 'ready', type: 'boolean', default: 'false', note: 'The content is here. Needed with children.' },
  ],
  tokens: ['border.divider', 'color.inkMuted', 'color.line', 'color.sunken', 'radius.tag', 'size.iconLg', 'space.group', 'space.inset', 'space.pair', 'space.related', 'text.caption', 'text.figure', 'text.small', 'text.strong', 'motion.effect'],
  usage: `<Card title="Invoices" inset="none">
  {invoices ? <InvoiceList invoices={invoices} /> : <Skeleton label="Loading invoices" />}
</Card>`,
  examples: [
    { title: 'A list of people', code: `<Skeleton label="Loading people" count={5} picture />` },
    { title: 'A figure', code: `<Skeleton label="Loading the balance" shape="figure" />` },
    { title: 'Turning into the content', code: `<Skeleton label="Loading invoices" ready={!!invoices}>
  <InvoiceList invoices={invoices ?? []} />
</Skeleton>` },
  ],
  wrong: { code: `{refreshing && <Skeleton label="Refreshing" />}`, why: 'It wipes out content people were reading. Keep the old content until the new arrives.', instead: `<Skeleton label="Loading orders" count={4} />` },
  accessibility: ['The blocks are hidden from screen readers. The label is announced once.', 'The place it holds is marked as busy until the content arrives.'],
  motion: ['A slow, faint pulse runs from the top left to the bottom right.', 'On the web, the content fades in quickly at the same height. In an app it needs the content inside for that.', 'With reduced motion the blocks stand still.', 'The blocks turn into the words together, not one after another. The words can be read a third of a second after they arrive. In an app, and with reduced motion, one fades into the other.'],
  responsive: ['Takes the same height as what replaces it at every width.'],
  performance: ['Plain boxes, so it costs almost nothing to draw.'],
  notesForAI: ['The real page title and headings show at once. If the title depends on what loads, show the plain name first: Orders. Only the unknown part is held.', 'Match the shape of what is coming. A generic block is worse than a line of text.', 'Only for the first load. On a refresh, keep what is there.', 'Every one needs an end: the content, an EmptyState, or an Alert.', 'Put the content inside when you can. It also brings the fade to apps. Do not hold content back to show the movement.'],
};
