import type { Spec } from './types.ts';

export const notificationList: Spec = {
  name: 'NotificationList', status: 'built',
  purpose: 'What has happened since someone was last here, newest first.',
  useWhen: ['Things happen while people are away, done by others: a reply, a payment, a visit that moved.'],
  avoidWhen: [
    { when: 'It is about what they just did.', use: 'Toast' },
    { when: 'It is about this page.', use: 'Alert' },
    { when: 'Everyone needs to know.', use: 'AnnouncementBar' },
    { when: 'It is a list of tasks.', use: 'ListRow' },
  ],
  variants: [
    { name: 'panel', use: 'The default. Sized for a Popover that opens from a bell.' },
    { name: 'page', use: 'With look page. The same list as a page of its own, and on a phone.' },
    { name: 'bell', use: 'With look bell. The button for the bar of an app, with the list inside it.' },
  ],
  states: [
    { name: 'new', behaviour: 'A dot in the action colour at the end, and a strong first line.' },
    { name: 'read', behaviour: 'No dot, and a regular first line.' },
    { name: 'something arrives', behaviour: 'It does not push the list. A button at the top says 2 new, and brings them in.' },
    { name: 'needs an answer', behaviour: 'With actions. Up to two small buttons under the words. After a press they turn into the answer: Accepted.' },
    { name: 'nothing', behaviour: 'You have seen everything. One calm line and no picture.' },
    { name: 'loading and failed', behaviour: 'A Skeleton of rows, or one line with Try again.' },
    { name: 'nothing new', behaviour: 'Only the bell. No dot and no nought.' },
    { name: 'some new', behaviour: 'A Count Badge on its shoulder, up to 9, then 9+.' },
    { name: 'one arrives', behaviour: 'The bell swings once and the number rolls. It does not open, and it makes no sound.' },
    { name: 'open', behaviour: 'The list grows out of the bell, under Today and Earlier, with Mark all as read at the top.' },
    { name: 'all read', behaviour: 'The dots go one after another, and the badge shrinks away.' },
    { name: 'older not shown', behaviour: 'If onMore fails, one line says so above Show older, which asks again.' },
  ],
  required: {
    loading: { state: 'loading and failed' },
    empty: { state: 'nothing' },
    error: { state: 'loading and failed' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves through the lines, and the buttons of those that ask something.' }, { keys: ['Enter'], does: 'Opens one, which marks it as read.' }, { keys: ['Esc'], does: 'In a Popover, closes it and goes back to the bell.' }],
  props: [
    { name: 'items', type: '{ id: string; title: string; at: string; detail?: string; read?: boolean; from?: { name: string; src?: string }; href?: string; onPress?: () => void; actions?: { label: string; onPress: () => Promise<boolean | void> }[] }[]', required: true, note: 'Newest first. title says who did what: Ada approved the plan. at is an ISO time.' },
    { name: 'onRead', type: '(ids: string[]) => void', required: true, note: 'Called when one is opened, and for all of them by Mark all as read.' },
    { name: 'waiting', type: 'number', default: '0', note: 'How many have arrived since the list was opened.' },
    { name: 'onShow', type: '() => void', note: 'Someone asked for the waiting ones.' },
    { name: 'onMore', type: '() => Promise<void>', note: 'Loads older ones when people reach the end.' },
    { name: 'settingsHref', type: 'string', note: 'Where people choose what they hear about.' },
    { name: 'loading', type: 'boolean', default: 'false', note: 'The first ones are on their way.' },
    { name: 'error', type: 'string', note: 'Why the list could not be shown.' },
    { name: 'look', type: "'panel' | 'page' | 'bell'", default: "'panel'", note: 'page fills its container. bell is the button with the list inside it.' },
    { name: 'unread', type: 'number', note: 'How many are new in all, when items holds only the first few.' },
  ],
  tokens: ['border.divider', 'border.focus', 'color.action', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.sunken', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.move', 'motion.moveFast', 'motion.touch', 'radius.tag', 'size.controlLg', 'size.controlSm', 'size.row', 'space.block', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.body', 'text.caption', 'text.small', 'text.strong'],
  usage: `<NotificationList
  items={news}
  onRead={markRead}
  waiting={arrived}
  onShow={showArrived}
  settingsHref="/settings/notifications"
/>`,
  examples: [
    { title: 'From a bell', code: `<Popover label="Notifications" icon="notifications">
  <NotificationList items={news} onRead={markRead} />
</Popover>` },
    { title: 'The bell in the bar of an app', code: `<NotificationList look="bell" items={news} unread={12} onRead={markRead} settingsHref="/settings/notifications" />` },
  ],
  wrong: { code: `<NotificationList items={[{ id: '1', title: 'You signed in', at: now }, { id: '2', title: 'Try our new feature!', at: now }]} onRead={markRead} />`, why: 'One is about what they just did and the other is an advert. After a few of these nobody opens the bell.', instead: `<NotificationList items={[{ id: '1', title: 'Pier Studio paid invoice 1042', at: paidAt, href: '/invoices/1042' }]} onRead={markRead} />` },
  accessibility: ['A real list, with headings for Today and Earlier.', 'New is read before the first line. The dot is not the only sign.', 'What arrives is announced once as a number, not line by line.', 'A line with actions is not pressable as a whole, so there are never two targets in one.'],
  motion: ['On reading one, its dot shrinks away and the words settle. With Mark all as read they go one after another, quickly, from the top.', 'New ones open at the top in one movement when they are asked for.', 'An answer crosses over from the buttons, with a tick that draws itself.', 'The bell swings from its top, once for each arrival, and never more often than every ten seconds.', 'With reduced motion only the number changes.'],
  responsive: ['The panel is 380 wide. On a phone the bell opens it as a page over the app, with a cross.', 'In an app, pulling down shows the waiting ones.'],
  performance: ['Load about 20, then more on the way down.', 'Times such as 5 minutes ago are kept up to date once a minute.'],
  notesForAI: ['Write who did what to which thing. Never You have a new notification.', 'Join repeats together: Ada and 3 others commented.', 'Opening the list does not mark everything as read. Opening one does.', 'Let people turn off each kind, and pass settingsHref.', 'It goes in bar on App Shell. One in the product.', 'Count what waits for this person. Not everything that happened.', 'On a phone it opens as a page of its own.'],
};
