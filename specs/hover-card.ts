import type { Spec } from './types.ts';

export const hoverCard: Spec = {
  name: 'HoverCard', status: 'built',
  purpose: 'Shows a glimpse of what a link leads to when someone points at it.',
  useWhen: ['Names of people, orders or places in running text or a table, on a wide screen.'],
  avoidWhen: [
    { when: 'People need it to decide. Show it on the page.', use: 'Card' },
    { when: 'It holds anything to press.', use: 'Popover' },
    { when: 'It only names an icon.', use: 'Tooltip' },
  ],
  variants: [
    { name: 'default', use: 'Two or three facts, as a small ListRow or a few lines of Text.' },
  ],
  states: [
    { name: 'hidden', behaviour: 'An ordinary Link.' },
    { name: 'shown', behaviour: 'After half a second on the link. Under it, or above when there is no room.' },
    { name: 'loading', behaviour: 'Pass a Skeleton of the same height as preview while it loads.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { page: 'Pass a short sentence as its content. The link still works.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Shows it when the link takes focus.' }, { keys: ['Esc'], does: 'Hides it and leaves focus on the link.' }, { keys: ['Enter'], does: 'Follows the link.' }],
  props: [
    { name: 'children', type: 'ReactElement', required: true, note: 'Exactly one Link.' },
    { name: 'preview', type: 'ReactNode', required: true, note: 'What to show. Nothing that can be pressed.' },
    { name: 'onOpen', type: '() => void', note: 'It is about to show. The moment to fetch.' },
  ],
  tokens: ['border.card', 'color.ink', 'color.line', 'color.surface', 'radius.card', 'shadow.overlay', 'space.group', 'space.inset', 'space.tight', 'motion.enterSmall', 'motion.leaveSmall'],
  usage: `<Text>
  Packed by{' '}
  <HoverCard preview={<ListRow leading={<Avatar name="Ada Marlow" />} title="Ada Marlow" detail="Workshop, Derby" />}>
    <Link href="/people/ada">Ada Marlow</Link>
  </HoverCard>
</Text>`,
  examples: [
    { title: 'Fetched when someone points', code: `<HoverCard
  onOpen={loadOrder}
  preview={order
    ? <OrderGlimpse order={order} />
    : <Skeleton label="Loading order 2207" shape="text" count={2} />}
>
  <Link href="/orders/2207">Order 2207</Link>
</HoverCard>` },
  ],
  wrong: { code: `<HoverCard preview={<Text>Delivery is £45 to this postcode</Text>}>
  <Link label="Delivery" href="/delivery" />
</HoverCard>`, why: 'A price people must know, hidden where phones and keyboards may never find it.', instead: `<ListRow title="Delivery to DE1" value="£45.00" />` },
  accessibility: ['It also shows on keyboard focus, and Escape hides it.', 'It stays while the pointer is over it.', 'Hidden from screen readers. The link leads to the same facts, so nothing is lost.'],
  motion: ['Waits half a second, then unrolls away from what it is about.'],
  responsive: ['Never on touch screens, where nothing can hover. React Native draws only the link.'],
  performance: ['The preview is drawn only when shown. Fetch in onOpen, not for every link on the page.'],
  notesForAI: ['If a phone user would miss something, it does not belong here.', 'Everything in it is also on the page the link opens.', 'Two or three facts. If it needs a heading and sections, let people open the page.'],
};
