import type { Spec } from './types.ts';

export const link: Spec = {
  name: 'Link', status: 'built',
  purpose: 'Words that take people somewhere: another screen, a page or another site.',
  useWhen: ['Going to a place from inside a sentence.', 'A quiet route such as See all, with standalone.'],
  avoidWhen: [
    { when: 'It changes something or stays on the same screen.', use: 'Button' },
    { when: 'It is the main way forward.', use: 'Button' },
    { when: 'The whole row goes somewhere.', use: 'ListRow' },
  ],
  variants: [
    { name: 'inline', use: 'Inside a sentence. The default. Always underlined.' },
    { name: 'standalone', use: 'On its own line, with a full-size touch target.' },
  ],
  states: [
    { name: 'default', behaviour: 'Ink, underlined.' },
    { name: 'hover', behaviour: 'Web only. The underline thickens.' },
    { name: 'focus', behaviour: 'Focus ring around the words on web. Native uses the system’s own.' },
    { name: 'pressed', behaviour: 'Fades slightly.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { page: 'The page it opens says what went wrong.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves focus to the link.' }, { keys: ['Enter'], does: 'Goes to the address.' }],
  props: [
    { name: 'children', type: 'string', required: true, note: 'Where it goes, in words.' },
    { name: 'href', type: 'string', required: true, note: 'Destination. There is no onPress: an action is a Button.' },
    { name: 'standalone', type: 'boolean', default: 'false', note: 'Adds the touch target. Not for use inside a sentence.' },
    { name: 'external', type: 'boolean', default: 'false', note: 'Leaves the product. Adds an icon, tells screen readers, and opens a new tab on web.' },
    { name: 'tone', type: "'default' | 'muted'", default: "'default'", note: 'muted for credits and sources.' },
  ],
  tokens: ['color.focus', 'color.ink', 'color.inkMuted', 'text.strong', 'space.pair', 'radius.tag', 'border.focus', 'motion.effectFast'],
  usage: `<Text>Read our <Link href="/privacy">privacy policy</Link> before you start.</Text>`,
  examples: [
    { title: 'On its own', code: `<Link href="/orders" standalone>See all orders</Link>` },
    { title: 'Crediting a source', code: `<Link href="https://www.ons.gov.uk" external tone="muted">
  Office for National Statistics
</Link>` },
  ],
  wrong: { code: `<Link href="#" onPress={retry}>Retry</Link>`, why: 'Retry is an action. As a link it breaks open in new tab, and screen readers promise a page that never comes. Use a quiet Button.', instead: `<Button label="Retry" variant="quiet" onPress={retry} />` },
  accessibility: ['Has the link role on both platforms and a real href on web.', 'The words must make sense alone. Never click here or learn more.', 'Underlined, so it does not rely on colour.', 'Standalone links are at least 44 high on native and 24 on web.'],
  motion: ['Colour and underline change quickly.'],
  responsive: ['Inline links wrap with the sentence.'],
  performance: ['Pass your router’s push function to DesignSystem once, and moving inside the product does not reload the page.'],
  notesForAI: ['Decide by asking whether the address changes. Yes is Link, no is Button. The main action may be a Button with href, even to a place on the same page.', 'Do not add an arrow after the words.', 'Only external links get an icon.'],
};
