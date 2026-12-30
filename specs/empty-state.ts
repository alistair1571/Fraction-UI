import type { Spec } from './types.ts';

export const emptyState: Spec = {
  name: 'EmptyState', status: 'built',
  purpose: 'Says what will appear in an empty place, and how to begin.',
  useWhen: ['A list or page with nothing in it yet.', 'A search or filter that found nothing.', 'A place that is finished, such as an inbox with nothing left.'],
  avoidWhen: [
    { when: 'It is still loading.', use: 'Skeleton' },
    { when: 'It failed to load.', use: 'Alert' },
  ],
  variants: [
    { name: 'first use', use: 'Nothing yet. Says what will be here, with the way to begin.' },
    { name: 'no results', use: 'Repeats what was searched for, with a way to clear it.' },
    { name: 'finished', use: 'Everything is done. One calm line and no button.' },
  ],
  states: [
    { name: 'default', behaviour: 'Lined up with the start of the content it replaces, in the same Card. Not centred, and no picture.' },
    { name: 'nothing found', behaviour: 'Says what was looked for, and Clear the filters.' },
    { name: 'closed', behaviour: 'A small lock before the words. Says who can open it, and Ask for access. After a press: Asked Asha just now.' },
    { name: 'broken', behaviour: 'Says what could not be fetched, that nothing is lost, and Try again. After two tries it adds the reference.' },
    { name: 'trying again', behaviour: 'The button is busy and the words stay, so the card does not jump.' },
  ],
  required: {
    loading: { state: 'trying again' },
    empty: { state: 'default' },
    error: { state: 'broken' },
  },
  keyboard: 'It has none of its own. Tab goes to its button.',
  props: [
    { name: 'title', type: 'string', required: true, note: 'What is true now: No invoices yet.' },
    { name: 'detail', type: 'string', note: 'What will appear here, or what to try.' },
    { name: 'action', type: '{ label: string; onPress?: () => void | Promise<boolean | void>; href?: string }', note: 'The one way to begin. A secondary button when the page already has a main one. It may return a promise, for Try again and Ask for access. The button shows that it is busy, and says so if it fails again.' },
    { name: 'main', type: 'boolean', default: 'true', note: 'Whether the action is the main one on the screen.' },
    { name: 'level', type: '2 | 3 | 4', default: '2', note: 'Heading level, to match the page.' },
    { name: 'kind', type: "'empty' | 'nothingFound' | 'closed' | 'broken'", default: "'empty'", note: 'Why there is nothing. closed is not allowed, broken could not be fetched.' },
    { name: 'reference', type: 'string', note: 'For your support team, with broken. Small, with a copy button.' },
  ],
  tokens: ['color.ink', 'color.inkMuted', 'motion.effect', 'motion.enterSmall', 'space.block', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.caption', 'text.heading'],
  usage: `<EmptyState
  title="No invoices yet"
  detail="Each one you send will be listed here, with who has paid."
  action={{ label: 'New invoice', href: '/invoices/new' }}
/>`,
  examples: [
    { title: 'Nothing found', code: `<EmptyState
  title="Nothing matches “harbor”"
  detail="Check the spelling, or search by invoice number."
  action={{ label: 'Clear search', onPress: clear }}
  main={false}
/>` },
    { title: 'All done', code: `<EmptyState title="Nothing left to pack" detail="The next orders arrive at 14:00." />` },
    { title: 'It could not be fetched', code: `<EmptyState
  kind="broken"
  title="We could not fetch the orders"
  detail="They are safe. It is only this page that cannot reach them."
  action={{ label: 'Try again', onPress: refetch }}
  reference="ord-7f3a"
/>` },
  ],
  wrong: { code: `<EmptyState title="Oops! It’s a little lonely here" />`, why: 'A joke instead of help. It does not say what belongs here or what to do.', instead: `<EmptyState
  title="No deliveries today"
  detail="Orders placed before 18:00 arrive tomorrow."
/>` },
  accessibility: ['The title is a real heading, so it can be found by moving through headings.', 'When a search empties a list, the title is announced without moving focus.'],
  motion: ['One set of words crosses over to the next in the same place.', 'What arrives after Try again fades in.'],
  responsive: ['The words are at most about 60 characters wide.', 'It never fills the screen height to look important.'],
  performance: ['Text only.'],
  notesForAI: ['Write this for every list you build. It is the first thing a new customer sees.', 'A small group on a page of groups needs only a line of small muted Text: No notes yet.', 'Leave out action if people cannot begin it here.', 'No illustration, no large grey icon, no Oops.', 'Tell nothing yet and nothing found apart. They need different words and different buttons.', 'For a part of a page. When the whole page cannot be shown, use Error Page.', 'Write all four for every list you build. closed and broken are the ones that get forgotten.', 'Never show broken as empty. No orders yet frightens someone who has 300.', 'closed says who to ask, by name if you know it.'],
};
