import type { Spec } from './types.ts';

export const countBadge: Spec = {
  name: 'CountBadge', status: 'built',
  purpose: 'Says how many new things are waiting behind a button or a tab.',
  useWhen: ['Unread messages or things to approve, on the icon that opens them.'],
  avoidWhen: [
    { when: 'It is a total, not something new. Tabs and ChipGroup show their own counts.', use: 'Tabs' },
    { when: 'It is a state.', use: 'Badge' },
    { when: 'It is a figure people came to read.', use: 'Text' },
  ],
  variants: [
    { name: 'on a control', use: 'In the corner of an IconButton.' },
    { name: 'by itself', use: 'At the end of a ListRow or a sidebar link.' },
    { name: 'dot', use: 'Something is new, and how many does not matter.' },
  ],
  states: [
    { name: 'default', behaviour: 'The number in a small filled pill, in the action colours.' },
    { name: 'none', behaviour: 'Draws nothing at 0.' },
    { name: 'many', behaviour: 'Stops at 99+.' },
  ],
  required: {
    loading: { page: 'Leave the number out until it is known.' },
    empty: { state: 'none' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: 'It takes no keys. Nothing in it can be pressed.',
  props: [
    { name: 'count', type: 'number', required: true, note: 'How many are new. 0 draws nothing.' },
    { name: 'label', type: 'string', required: true, note: 'What they are, read aloud after the number: unread messages.' },
    { name: 'children', type: 'ReactElement', note: 'The IconButton it sits on. Leave out to show it by itself.' },
    { name: 'dot', type: 'boolean', default: 'false', note: 'A dot in place of the number. The number is still read aloud.' },
  ],
  tokens: ['border.focus', 'color.action', 'color.onAction', 'color.surface', 'space.pair', 'space.tight', 'text.micro', 'motion.touch'],
  usage: `<CountBadge count={unread} label="unread messages">
  <IconButton icon="notifications" label="Inbox" onPress={openInbox} />
</CountBadge>`,
  examples: [
    { title: 'At the end of a row', code: `<ListRow
  title="To approve"
  trailing={<CountBadge count={4} label="to approve" />}
  href="/approve"
/>` },
  ],
  wrong: { code: `<CountBadge count={1} label="new feature">
  <IconButton icon="settings" label="Settings" onPress={openSettings} />
</CountBadge>`, why: 'Nothing is waiting. It uses people’s sense of unfinished work to get a press.', instead: `<IconButton icon="settings" label="Settings" onPress={openSettings} />` },
  accessibility: ['Read with its control as one: Inbox, 3 unread messages.', 'A new count is not announced by itself, or it would interrupt.'],
  motion: ['Pops when the number changes, not when the page opens.'],
  responsive: ['Same at every width. It grows with text size.'],
  performance: ['Plain text with a fill. No cost worth measuring.'],
  notesForAI: ['Only for things that are new to this person and that opening it clears.', 'Two on a screen at most, or none stands out.', 'Not red. Red means that something is wrong.'],
};
