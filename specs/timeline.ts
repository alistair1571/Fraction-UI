import type { Spec } from './types.ts';

export const timeline: Spec = {
  name: 'Timeline', status: 'built',
  purpose: 'What has happened to one thing, in order, with who did it and when.',
  useWhen: ['The history of an order, a project or a customer.', 'People ask who changed this, and when.'],
  avoidWhen: [
    { when: 'Some of the steps are still to come.', use: 'Stepper' },
    { when: 'It is news for this person from all over the app.', use: 'NotificationList' },
    { when: 'It is what is booked.', use: 'Schedule' },
  ],
  variants: [
    { name: 'people', use: 'With by. Each event starts with a small Avatar.' },
    { name: 'events', use: 'Without by. A small dot on the line, or an icon.' },
  ],
  states: [
    { name: 'default', behaviour: 'A thin line down the left. What happened in a sentence, with the time muted beside it.' },
    { name: 'a new day', behaviour: 'The date once, above the first event of that day: Today, Yesterday, 4 March.' },
    { name: 'something changed', behaviour: 'With from and to, the old value is struck through and the new one follows.' },
    { name: 'many of the same', behaviour: 'Several in a row by one person fold into one line: Ada added 6 photos.' },
    { name: 'just now', behaviour: 'A new event drops in at the top, and the line grows to meet it.' },
    { name: 'older', behaviour: 'One quiet button at the end: Show older.' },
    { name: 'loading', behaviour: 'Skeleton rows with the line at the left.' },
    { name: 'empty', behaviour: 'One muted line: Nothing has happened yet.' },
    { name: 'older not shown', behaviour: 'If onMore fails, one line says so above Show older, which asks again.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { state: 'empty' },
    error: { state: 'older not shown' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to what can be opened, and to Show older.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'Names it for screen readers: History of invoice 1042.' },
    { name: 'items', type: "{ id: string; title: string; at: string; by?: { name: string; src?: string }; detail?: string; change?: { from: string; to: string }; icon?: IconName; tone?: 'positive' | 'negative' | 'caution'; href?: string; also?: string[] }[]", required: true, note: 'title is a whole sentence. tone colours the icon only. also is what folds away.' },
    { name: 'order', type: "'newest' | 'oldest'", default: "'newest'", note: 'oldest for a story that is read from the start.' },
    { name: 'onMore', type: '() => Promise<void>', note: 'Adds Show older.' },
    { name: 'loading', type: 'boolean', default: 'false', note: 'Before the first ones arrive.' },
  ],
  tokens: ['border.divider', 'border.focus', 'color.caution', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.positive', 'color.surface', 'radius.tag', 'size.iconLg', 'size.iconSm', 'space.block', 'space.group', 'space.pair', 'space.related', 'text.caption', 'text.small', 'text.strong', 'motion.effect', 'motion.effectFast', 'motion.move', 'motion.moveFast'],
  usage: `<Timeline
  label="History of invoice 1042"
  items={[
    { id: '3', title: 'Pier Studio paid the invoice', at: '2027-03-04T09:12', icon: 'check', tone: 'positive' },
    { id: '2', title: 'Ada changed the total', at: '2027-03-02T16:40', by: { name: 'Ada Marlow' }, change: { from: '£1,150', to: '£1,200' } },
    { id: '1', title: 'Ada made the invoice', at: '2027-03-02T16:31', by: { name: 'Ada Marlow' } },
  ]}
/>`,
  examples: [
    { title: 'Read from the start', code: `<Timeline label="How the repair went" order="oldest" items={events} />` },
    { title: 'A long history', code: `<Timeline label="History of Mill Lane" items={events} onMore={loadOlder} />` },
  ],
  wrong: { code: `<Timeline label="Our story" items={[{ id: 'a', title: 'Founded', at: '2019-01-01' }, { id: 'b', title: 'Raised funding', at: '2021-01-01' }]} />`, why: 'Milestones for show. Two short facts need a sentence, not a line with dots.', instead: `<Text>Started in Derby in 2019. Twelve of us now work from the old mill.</Text>` },
  accessibility: ['An ordered list with a name. Each day is a heading.', 'The full date and time are read, not only Yesterday.', 'A change is read as: from £1,150 to £1,200.', 'A new event is announced once. The line and dots are not read.'],
  motion: ['A new event drops in, and the line draws down to it.', 'What is folded opens in place with its height.', 'In a change, the line through the old value draws itself when the event is new.'],
  responsive: ['On a phone the time goes under the sentence.', 'The line stays on the left at every width. Events never take turns on either side.'],
  performance: ['Fetch about 20 at a time.'],
  notesForAI: ['Write whole sentences with a person in them: Ada sent the invoice. Not Invoice sent.', 'Leave out events that nobody would look for, such as Page viewed.', 'It is a record. Nothing in it can be edited or deleted.', 'Use tone for at most one event in ten.'],
};
