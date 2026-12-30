import type { Spec } from './types.ts';

export const kbd: Spec = {
  name: 'Kbd', status: 'built',
  purpose: 'Shows the keys to press, as they are printed on the person’s own keyboard.',
  useWhen: ['A list of shortcuts.', 'A hint beside a search field or in an empty state.'],
  avoidWhen: [
    { when: 'It names an icon button too. Use the shortcut on Tooltip.', use: 'Tooltip' },
    { when: 'It is code or a value.', use: 'Text' },
  ],
  variants: [
    { name: 'one key', use: 'Esc.' },
    { name: 'together', use: 'Keys held at once: mod+k.' },
    { name: 'in turn', use: 'One after another, with a space: g o.' },
  ],
  states: [
    { name: 'on a Mac', behaviour: 'Symbols: ⌘K.' },
    { name: 'elsewhere', behaviour: 'Words: Ctrl K.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: 'It takes no keys. Nothing in it can be pressed.',
  props: [
    { name: 'keys', type: 'string', required: true, note: 'Joined with +, or a space for one after another. mod is ⌘ on a Mac and Ctrl elsewhere.' },
  ],
  tokens: ['border.card', 'color.inkMuted', 'color.line', 'color.surface', 'radius.tag', 'space.pair', 'space.related', 'space.tight', 'text.micro'],
  usage: `<ListRow title="Find an order" trailing={<Kbd keys="mod+k" />} />`,
  examples: [
    { title: 'In a sentence', code: `<Text>Press <Kbd keys="esc" /> to close.</Text>` },
  ],
  wrong: { code: `<Text>Press ⌘K to search</Text>`, why: 'Wrong for everyone not on a Mac.', instead: `<Text>Press <Kbd keys="mod+k" /> to search</Text>` },
  accessibility: ['Read as words: Command K. Symbols alone are often skipped.', 'It only shows the keys. You still have to make them work, and offer the same with a button.'],
  motion: ['None.'],
  responsive: ['Leave it out on phones, where there are no keys to press.'],
  performance: ['Plain text with an edge. No cost worth measuring.'],
  notesForAI: ['Write mod, never ⌘ or Ctrl.', 'Only for shortcuts that work now.', 'Flat, with a hairline. No raised keys.'],
};
