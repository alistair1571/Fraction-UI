import type { Spec } from './types.ts';

export const tabBar: Spec = {
  name: 'TabBar', status: 'built',
  purpose: 'The three to five main sections of a phone app, always within reach of a thumb.',
  useWhen: ['An app, or a web app on a phone, with a few places people move between all day.'],
  avoidWhen: [
    { when: 'It splits up one page.', use: 'Tabs' },
    { when: 'It is a web app on a wide screen.', use: 'Sidebar' },
    { when: 'It changes how something is shown.', use: 'SegmentedControl' },
  ],
  variants: [
    { name: 'default', use: 'An icon with a word under it, in equal parts.' },
    { name: 'with counts', use: 'A CountBadge on the icon, for something new that waits for this person.' },
  ],
  states: [
    { name: 'default', behaviour: 'Muted icon and word on the surface, with a hairline above.' },
    { name: 'chosen', behaviour: 'A soft grey tile behind the icon. The icon and word are in the ink colour.' },
    { name: 'pressed', behaviour: 'The icon gives a little under the finger.' },
    { name: 'pressed again', behaviour: 'On the chosen one: the page goes back to its top, then to the first screen of that section.' },
    { name: 'keyboard open', behaviour: 'The bar moves out of the way.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves from section to section.' }, { keys: ['Enter', 'Space'], does: 'Opens it.' }],
  props: [
    { name: 'items', type: '{ value: string; label: string; icon: IconName; href?: string; count?: number; countLabel?: string }[]', required: true, note: 'Three to five. One word each. countLabel says what the count is.' },
    { name: 'value', type: 'string', required: true, note: 'The section that is open.' },
    { name: 'onChange', type: '(value: string) => void', required: true, note: 'Gets the section. Also called for the one that is open, so you can go back to its start.' },
    { name: 'label', type: 'string', default: "'Main'", note: 'Read aloud, not shown.' },
  ],
  tokens: ['border.divider', 'border.focus', 'color.action', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.onAction', 'color.sunken', 'color.surface', 'radius.control', 'size.iconLg', 'size.row', 'space.pair', 'space.tight', 'text.micro', 'motion.effectFast', 'motion.move', 'motion.moveFast', 'motion.touch'],
  usage: `<TabBar
  value={section}
  onChange={open}
  items={[
    { value: 'today', label: 'Today', icon: 'home' },
    { value: 'visits', label: 'Visits', icon: 'calendar' },
    { value: 'messages', label: 'Messages', icon: 'mail', count: 3, countLabel: 'unread messages' },
    { value: 'you', label: 'You', icon: 'user' },
  ]}
/>`,
  examples: [
    { title: 'On the web, with addresses', code: `<TabBar value={section} onChange={open} items={sectionsWithAddresses} />` },
  ],
  wrong: { code: `<TabBar value={tab} onChange={setTab} items={[home, search, add, activity, settings, help]} />`, why: 'Six is too many to hit with a thumb. Adding something is an action and not a place.', instead: `<TabBar value={tab} onChange={setTab} items={fourPlaces} />` },
  accessibility: ['On the phone these are tabs with a place: Visits, tab, 2 of 4. On the web it is a navigation landmark with links.', 'A count is read after the name: Messages, 3 unread messages.', 'With very large text, a long press shows the icon and word in the middle of the screen.', 'The tile and the darker word mean it never relies on colour.'],
  motion: ['The tile slides from the old section to the new one, stretching a little on the way.', 'The icon that is chosen gives and springs back. A new count pops in.', 'The page itself is not part of it. Let it fade and never slide, because sections have no side.'],
  responsive: ['It fills the width and stays above the safe area at the bottom.', 'On a tablet on its side, and on wide screens, use Sidebar with the same sections.'],
  performance: ['Keep each section as people left it, with its place in the list.'],
  notesForAI: ['Every icon has its word. Never icons alone.', 'No raised button in the middle. The main action goes in PageHeader.', 'Pass its height to DesignSystem as toastOffset, so a toast sits above it.', 'Settings is rarely a section. Put it under You.'],
};
