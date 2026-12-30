import type { Spec } from './types.ts';

export const alert: Spec = {
  name: 'Alert', status: 'built',
  purpose: 'Tells people about something on this page that they should know or act on.',
  useWhen: ['A whole form or page failed.', 'Something needs attention before it becomes a problem: a card about to expire.', 'A result that should stay in view, such as Application sent.'],
  avoidWhen: [
    { when: 'It is about one field.', use: 'FormField' },
    { when: 'It confirms a small thing that just worked.', use: 'Toast' },
    { when: 'People must answer before going on.', use: 'Dialog' },
    { when: 'It is the state of one item in a list.', use: 'Badge' },
  ],
  variants: [
    { name: 'muted', use: 'The default. Worth knowing, nothing to fix.' },
    { name: 'positive', use: 'Something important worked.' },
    { name: 'caution', use: 'It will become a problem.' },
    { name: 'negative', use: 'It has gone wrong.' },
  ],
  states: [
    { name: 'default', behaviour: 'The same edge and fill as Card. Only the icon takes the tone. With muted it has the accent.' },
    { name: 'with an action', behaviour: 'One button under the box, at the end, in the accent. No other button has that colour.' },
    { name: 'closable', behaviour: 'A close button at the end, when onClose is set.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { state: 'default' },
  },
  keyboard: 'It has none of its own. Tab goes to its button, if it has one.',
  props: [
    { name: 'title', type: 'string', required: true, note: 'What happened, in one sentence.' },
    { name: 'tone', type: "'muted' | 'positive' | 'caution' | 'negative'", default: "'muted'", note: 'How serious it is.' },
    { name: 'detail', type: 'string', note: 'What to do about it.' },
    { name: 'action', type: '{ label: string; onPress?: () => void; href?: string }', note: 'The way to fix it.' },
    { name: 'onClose', type: '() => void', note: 'Lets people put it away. Leave out if it is still true.' },
    { name: 'level', type: '2 | 3 | 4', default: '2', note: 'Heading level, to match the page.' },
  ],
  tokens: ['border.card', 'color.accent', 'color.accentFill', 'color.caution', 'color.ink', 'color.line', 'color.negative', 'color.onAccent', 'color.positive', 'color.surface', 'radius.card', 'shadow.card', 'space.group', 'space.inset', 'space.pair', 'space.related', 'text.section'],
  usage: `<Alert
  tone="negative"
  title="We could not save the booking"
  detail="You seem to be offline. Nothing you typed is lost."
  action={{ label: 'Try again', onPress: save }}
/>`,
  examples: [
    { title: 'Before it becomes a problem', code: `<Alert
  tone="caution"
  title="Your card expires this month"
  detail="Add a new one before the next charge on 4 January."
  action={{ label: 'Update card', href: '/billing/card' }}
/>` },
    { title: 'Worth knowing', code: `<Alert
  title="We are closed on 25 and 26 December"
  detail="Orders placed now arrive on 28 December."
  onClose={hide}
/>` },
  ],
  wrong: { code: `<Alert tone="negative" title="Error" detail="Something went wrong (500)." />`, why: 'It says nothing about what failed, whether work was lost or what to do next.', instead: `<Alert
  tone="negative"
  title="The report did not load"
  detail="Your data is safe. Try again in a minute."
  action={{ label: 'Try again', onPress: load }}
/>` },
  accessibility: ['Negative is announced at once. The others wait for a pause.', 'Only one that appears after the page loads is announced.', 'Each tone has its own icon, so it never relies on colour.', 'The icon is hidden from screen readers. The title says how serious it is in words.'],
  motion: ['None. It is part of the page, and what is below moves down once.'],
  responsive: ['As wide as the content it is about.', 'The button goes under the words at every width.'],
  performance: ['Nothing to load.'],
  notesForAI: ['Put it above the thing it is about, not always at the top of the page.', 'Say what happened, whether anything was lost, and what to do.', 'It has its own edge, so it takes the place of a Card and never goes inside one, except in a form.', 'One at a time. If there are three, the page has a bigger problem.', 'Never use it to sell something.'],
};
