import type { Spec } from './types.ts';

export const pullToRefresh: Spec = {
  name: 'PullToRefresh', status: 'built',
  purpose: 'Fetches what is new when a list is pulled down from its top.',
  useWhen: ['A list in an app that changes while people are away: messages, orders, payments.'],
  avoidWhen: [
    { when: 'It is one figure that can keep itself up to date.', use: 'MetricCard' },
    { when: 'It is the first time the list loads.', use: 'Skeleton' },
    { when: 'It is a web page for a mouse. Give people a Refresh button.', use: 'IconButton' },
  ],
  variants: [
    { name: 'in an app', use: 'The default. Around the list that fills the screen.' },
    { name: 'on the web', use: 'Works under a finger. With a mouse it shows a Refresh button beside the time instead.' },
  ],
  states: [
    { name: 'resting', behaviour: 'Nothing shows. The list is where it should be.' },
    { name: 'pulling', behaviour: 'The list follows the finger, less and less. In the gap a ring closes as far as it has been pulled.' },
    { name: 'far enough', behaviour: 'The ring is whole and gives a small tap in the hand. Let go now, or push back up to change your mind.' },
    { name: 'fetching', behaviour: 'The gap closes to one line and the ring turns. The list can still be read and pressed.' },
    { name: 'something new', behaviour: 'The ring becomes a tick with 3 new. New rows open at the top and the rest slide down.' },
    { name: 'nothing new', behaviour: 'It says Up to date, for a second, and closes.' },
    { name: 'failed', behaviour: 'It says No connection. The old list stays, with the time it was last fetched.' },
  ],
  required: {
    loading: { state: 'fetching' },
    empty: { state: 'nothing new' },
    error: { state: 'failed' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Goes to the Refresh button. Under a finger it shows only then.' }, { keys: ['Enter', 'Space'], does: 'Refreshes.' }],
  props: [
    { name: 'onRefresh', type: '() => Promise<number | void>', required: true, note: 'Fetches. Return how many are new, so that it can say so. Throw when it fails.' },
    { name: 'children', type: 'ReactNode', required: true, note: 'The list.' },
    { name: 'updated', type: 'string', note: 'When it was last fetched, as an ISO time. Shown while pulling: Updated 4 minutes ago.' },
    { name: 'label', type: 'string', default: "'Refresh'", note: 'Names the action for people who cannot pull.' },
  ],
  tokens: ['color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.positive', 'motion.effect', 'motion.moveFast', 'size.controlSm', 'size.iconMd', 'space.group', 'space.pair', 'space.related', 'space.tight', 'text.caption'],
  usage: `<PullToRefresh onRefresh={fetchOrders} updated={fetchedAt}>
  <List label="Orders">{rows}</List>
</PullToRefresh>`,
  examples: [
    { title: 'Under a page title', code: `<Stack gap="block">
  <PageHeader title="Orders" />
  <PullToRefresh onRefresh={fetchOrders} label="Refresh orders">
    <List label="Orders">{rows}</List>
  </PullToRefresh>
</Stack>` },
  ],
  wrong: { code: `<PullToRefresh onRefresh={fetchBalance}><Balance /></PullToRefresh>\n<Text>Pull down to see your latest balance</Text>`, why: 'The figure on the screen is wrong until somebody knows to pull. Pulling is a habit, and never the only way to the truth.', instead: `<PullToRefresh onRefresh={fetchOrders} updated={fetchedAt}><List label="Orders">{rows}</List></PullToRefresh>` },
  accessibility: ['There is always another way: a Refresh button for a mouse and a keyboard, and an action on the list for a screen reader.', 'What came of it is announced: 3 new, or Up to date.', 'Focus stays where it was when rows are added above.'],
  motion: ['The list stretches after the finger and gives less the further it goes, so people feel the end of it.', 'The ring is tied to the finger. It never runs ahead.', 'Let go early and it springs back at the speed of the finger.', 'With reduced motion the gap opens and closes at once, and the ring stands still beside the words.'],
  responsive: ['On iOS it stretches under the title. On Android it uses the same drawing, in place of the system’s own.', 'On the web it works only when the page is at its top, and turns off the browser’s own pull for that page.'],
  performance: ['The pull is drawn without rendering the list again.', 'It shows for at least half a second, so that a fast answer does not flicker.'],
  notesForAI: ['Fetch by yourself as well: when the screen opens and when the app comes back to the front.', 'Keep the old rows until the new ones arrive. Never swap the list for a Skeleton.', 'One on a screen, around the list that scrolls.', 'Return the number of new things. A ring that only stops says nothing.'],
};
