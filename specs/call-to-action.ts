import type { Spec } from './types.ts';
import { sectionProps as s } from './section.ts';

export const callToAction: Spec = {
  name: 'CallToAction', status: 'built', webOnly: true,
  purpose: 'The last ask on a page, once people have read enough to say yes.',
  useWhen: ['The end of a page on a website, once.'],
  avoidWhen: [
    { when: 'It is the first screen.', use: 'Hero' },
    { when: 'It is in the middle of an app.', use: 'UpgradePrompt' },
    { when: 'What is asked for is an email address.', use: 'NewsletterForm' },
  ],
  variants: [
    { name: 'plain', use: 'The default. One serif sentence on the page, with the button under it.' },
    { name: 'panel', use: 'With panel. On a wide panel with the wash inside, when the page above it is quiet.' },
    { name: 'with what happens next', use: 'With next. Two or three short steps beside the button.' },
  ],
  states: [
    { name: 'default', behaviour: 'The sentence, the button and the terms. Nothing else.' },
    { name: 'pointing at the button', behaviour: 'As Button. In a panel, the light in the wash leans a little towards the pointer.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the button.' }, { keys: ['Enter'], does: 'Goes on.' }],
  props: [
    { ...s.title, note: 'What they will have if they press it.' },
    s.text,
    { ...s.action, required: true, note: 'The same Button as in Hero, with the same words.' },
    { name: 'terms', type: 'string', note: 'What it costs or starts.' },
    { name: 'next', type: 'string[]', note: 'What happens after they press, in two or three steps.' },
    { name: 'panel', type: 'boolean', default: 'false', note: 'On a panel with the wash.' },
    s.level,
  ],
  tokens: ['border.card', 'border.divider', 'color.canvas', 'color.ink', 'color.inkMuted', 'color.line', 'color.sunken', 'color.surface', 'motion.moveSlow', 'radius.tray', 'size.iconLg', 'size.row', 'space.group', 'space.inset', 'space.related', 'space.section', 'text.lead', 'text.micro', 'text.small', 'text.title'],
  usage: `<CallToAction
  title="Tomorrow’s list could be there at five"
  action={<Button label="Ask for a trial" size="lg" href="/trial" />}
  terms="30 days free, then £29 a month"
  next={['We ring you the same day', 'We connect your till, in about 20 minutes', 'The first list comes the next morning']}
/>`,
  examples: [{ title: 'On a panel', code: `<CallToAction
  title="Tomorrow’s list could be there at five"
  action={<Button label="Ask for a trial" size="lg" href="/trial" />}
  panel
/>` }],
  wrong: { code: `<CallToAction title="Ready to get started?" text="Join thousands of happy customers today!" />`, why: 'A question nobody asked, a number nobody counted, and no word on what happens next.', instead: `<CallToAction title="Your first list, tomorrow at five" action={<Button label="Ask for a trial" size="lg" href="/trial" />} terms="30 days free" />` },
  accessibility: ['The title is a heading, so people who jump by heading find it.', 'The steps are a numbered list.'],
  motion: ['The light leans slowly after the pointer and settles when it leaves. It is behind the words and never under them.', 'On a touch screen and with reduced motion it stays still.'],
  responsive: ['On a phone the button is the full width, and the steps go under it.'],
  performance: ['The wash is a gradient, with no picture to load.'],
  notesForAI: ['One on a page, at the end.', 'The same action as in Hero, in the same words.', 'Never Ready to get started.', 'No countdown, unless something really ends then.'],
};
