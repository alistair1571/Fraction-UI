import type { Spec } from './types.ts';

export const errorPage: Spec = {
  name: 'ErrorPage', status: 'built',
  purpose: 'Takes the place of a page that cannot be shown, says why and gives a way on.',
  useWhen: ['The address leads nowhere, the person may not see it, or the whole page failed.'],
  avoidWhen: [
    { when: 'Only a part of the page failed.', use: 'Alert' },
    { when: 'There is nothing here yet.', use: 'EmptyState' },
    { when: 'The form has mistakes in it.', use: 'FormField' },
  ],
  variants: [
    { name: 'missing', use: 'Nothing at this address, or it has gone.' },
    { name: 'closed', use: 'They are signed in but may not see it. Offers to ask for access.' },
    { name: 'broken', use: 'Our fault. Says that their work is safe, if it is, and offers Try again.' },
    { name: 'offline', use: 'No connection. Comes back by itself.' },
    { name: 'paused', use: 'Planned work. Says when it will be back.' },
  ],
  states: [
    { name: 'default', behaviour: 'A serif title, one or two lines and a button, on the left of the page where the content would be. The navigation stays.' },
    { name: 'trying again', behaviour: 'The button shows that it is busy. The words stay.' },
    { name: 'failed again', behaviour: 'The line under the button says so and when: Still not working at 14:32.' },
    { name: 'back online', behaviour: 'Says Back online, then shows the page by itself.' },
  ],
  required: {
    loading: { state: 'trying again' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { state: 'failed again' },
  },
  keyboard: [{ keys: ['Tab'], does: 'From the title, which has focus, to the button and then the link.' }, { keys: ['Enter'], does: 'Goes on, or tries again.' }],
  props: [
    { name: 'kind', type: "'missing' | 'closed' | 'broken' | 'offline' | 'paused'", required: true, note: 'Brings its own title, detail and button. Pass the others to be more exact.' },
    { name: 'title', type: 'string', note: 'What is true, in words: We cannot find that invoice.' },
    { name: 'detail', type: 'string', note: 'Why, and what they can do.' },
    { name: 'action', type: '{ label: string; href?: string; onPress?: () => Promise<boolean | void> }', note: 'The best way on. For missing, the list it would have been in.' },
    { name: 'other', type: '{ label: string; href: string }', note: 'A second way, as a link: Contact us.' },
    { name: 'reference', type: 'string', note: 'For your support team. Small, with a copy button.' },
  ],
  tokens: ['color.ink', 'color.inkMuted', 'motion.enterSmall', 'size.controlLg', 'space.block', 'space.group', 'space.pair', 'space.related', 'space.section', 'text.caption', 'text.lead', 'text.title'],
  usage: `<ErrorPage
  kind="missing"
  title="We cannot find that invoice"
  detail="It may have been deleted, or the link may be cut short."
  action={{ label: 'See all invoices', href: '/invoices' }}
/>`,
  examples: [
    { title: 'Our fault', code: `<ErrorPage
  kind="broken"
  detail="Everything you saved is safe. We have been told about it."
  action={{ label: 'Try again', onPress: reload }}
  reference="7F2-K9"
/>` },
    { title: 'Not allowed', code: `<ErrorPage
  kind="closed"
  title="Ada has not shared this project with you"
  action={{ label: 'Ask for access', onPress: askAccess }}
/>` },
  ],
  wrong: { code: `<ErrorPage kind="missing" title="Oops! 404" detail="Looks like you’re lost in space." />`, why: 'A code and a joke, and no way on.', instead: `<ErrorPage kind="missing" action={{ label: 'See all projects', href: '/projects' }} />` },
  accessibility: ['The title is the h1 and gets focus.', 'The title of the browser tab says it too.', 'Back online is announced before the page changes.', 'The server still answers with the right code, such as 404. This only draws the page.'],
  motion: ['Trying again keeps the page still. Only the button moves.', 'When the connection returns, Back online crosses over the title, and the page follows a moment later.', 'The reference shows a tick when it is copied.'],
  responsive: ['The words are at most about 50 characters wide.', 'On a phone the button fills the width.', 'In an app, missing is rare. offline is the one to test.'],
  performance: ['Must work when nothing else does: no data, and no fonts it has to wait for.'],
  notesForAI: ['Do not show a big 404 or an illustration.', 'If someone may not see a thing, consider whether saying that it exists gives something away. Then use missing.', 'Never blame them. The link is broken, not the person.', 'Build all five kinds that can happen before calling an app done.'],
};
