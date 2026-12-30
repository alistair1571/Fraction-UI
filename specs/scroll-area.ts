import type { Spec } from './types.ts';

export const scrollArea: Spec = {
  name: 'ScrollArea', status: 'built',
  purpose: 'Lets one part of a page scroll by itself, and shows when there is more.',
  useWhen: ['A long list inside a card or panel that has to stay a fixed height.', 'Something wide that cannot be made narrower, such as a table on a phone.'],
  avoidWhen: [
    { when: 'The page itself can scroll. That is nearly always better.', use: 'Stack' },
    { when: 'It is a row of filters. They scroll by themselves with scroll.', use: 'ChipGroup' },
    { when: 'It is a panel. It scrolls its own contents.', use: 'Sheet' },
  ],
  variants: [
    { name: 'vertical', use: 'The default. Up and down.' },
    { name: 'horizontal', use: 'Side to side, for something wide.' },
  ],
  states: [
    { name: 'all in view', behaviour: 'Looks like nothing. No bar and no lines.' },
    { name: 'more hidden', behaviour: 'A hairline at each edge where something is hidden, as in Sheet. It goes when people reach the end.' },
    { name: 'focus', behaviour: 'Can be reached with Tab, so arrow keys scroll it. The ring sits inside its edge.' },
  ],
  required: {
    loading: { page: 'Put a Skeleton inside it.' },
    empty: { page: 'Put an EmptyState inside it.' },
    error: { page: 'Put an Alert inside it.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the area, only when there is something to scroll.' }, { keys: ['↑', '↓'], does: 'Scrolls it. Left and right for something wide.' }, { keys: ['Space'], does: 'Scrolls it by a screenful.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'What is in it. Read aloud, not shown.' },
    { name: 'children', type: 'ReactNode', required: true, note: 'What scrolls.' },
    { name: 'direction', type: "'vertical' | 'horizontal'", default: "'vertical'", note: 'One way only, never both.' },
    { name: 'height', type: "'third' | 'half' | 'fill'", default: "'half'", note: 'The most it takes of the window, or all that its container gives. Vertical only.' },
  ],
  tokens: ['border.divider', 'border.focus', 'color.focus', 'color.line', 'motion.effectFast'],
  usage: `<Card title="Activity" inset="none">
  <ScrollArea label="Activity" height="third">
    <List label="Activity">{rows}</List>
  </ScrollArea>
</Card>`,
  examples: [
    { title: 'Something wide on a phone', code: `<ScrollArea label="Prices by month" direction="horizontal">
  <PriceTable />
</ScrollArea>` },
  ],
  wrong: { code: `<ScrollArea label="Page" height="fill">
  <WholePage />
</ScrollArea>`, why: 'Two things that scroll, one inside the other. The browser’s own scrolling, find and back stop working well.', instead: `<Stack gap="section">
  <WholePage />
</Stack>` },
  accessibility: ['A named region that Tab can reach, only when there is something to scroll.', 'The system’s own scroll bar, so it follows each person’s settings.'],
  motion: ['The hairlines fade in and out. Scrolling is never smoothed or slowed.'],
  responsive: ['On phones prefer the whole page scrolling. Two scrolling parts under one thumb fight each other.'],
  performance: ['Draws everything in it. For more than a few hundred rows use a list that draws only what is in view.'],
  notesForAI: ['Reach for this last. Try a shorter list with a link to the rest.', 'Never put one inside another.', 'Let a row be cut in half at the edge. That says more is there better than any line.'],
};
