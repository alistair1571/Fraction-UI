import type { Spec } from './types.ts';

export const tabs: Spec = {
  name: 'Tabs', status: 'built',
  purpose: 'Splits one page about one thing into parts, shown one at a time.',
  useWhen: ['Two to about six parts of the same thing: an order’s items, history and notes.'],
  avoidWhen: [
    { when: 'It shows the same data another way, such as by week or month.', use: 'SegmentedControl' },
    { when: 'The parts lead to different places in the product.', use: 'Link' },
    { when: 'People need to compare the parts, or read them all.', use: 'Stack' },
  ],
  variants: [
    { name: 'default', use: 'Words on a hairline, with a line under the chosen one.' },
    { name: 'with counts', use: 'How many things a part holds, when that helps people choose.' },
  ],
  states: [
    { name: 'default', behaviour: 'Muted word.' },
    { name: 'selected', behaviour: 'Ink word, with a 2 line under it that sits on the hairline.' },
    { name: 'hover', behaviour: 'Web only. The word turns to ink.' },
    { name: 'focus', behaviour: 'Focus ring around the word on web.' },
  ],
  required: {
    loading: { page: 'Put a Skeleton in the open part.' },
    empty: { page: 'Put an EmptyState in the open part.' },
    error: { page: 'Put an Alert in the open part.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the chosen tab, then into its content.' }, { keys: ['←', '→'], does: 'Chooses the tab before or after, and round again.' }, { keys: ['Home', 'End'], does: 'Chooses the first or last tab.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'What is split up. Read aloud, not shown.' },
    { name: 'value', type: 'string', required: true, note: 'The part that is shown.' },
    { name: 'onChange', type: '(value: string) => void', required: true, note: 'Gets the part’s value.' },
    { name: 'items', type: '{ value: string; label: string; count?: number; content: ReactNode }[]', required: true, note: 'One word each if possible, the most used first.' },
  ],
  tokens: ['border.divider', 'border.focus', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'radius.tag', 'size.controlLg', 'space.block', 'space.pair', 'space.related', 'space.tight', 'text.button', 'motion.effect', 'motion.effectFast', 'motion.move', 'motion.moveFast'],
  usage: `<Tabs
  label="Order 2207"
  value={part}
  onChange={setPart}
  items={[
    { value: 'items', label: 'Items', content: itemList },
    { value: 'history', label: 'History', content: history },
    { value: 'notes', label: 'Notes', content: notes },
  ]}
/>`,
  examples: [
    { title: 'With counts', code: `<Tabs
  label="Pier Studio"
  value={part}
  onChange={setPart}
  items={[
    { value: 'invoices', label: 'Invoices', count: 12, content: invoices },
    { value: 'people', label: 'People', count: 3, content: people },
  ]}
/>` },
  ],
  wrong: { code: `<Tabs label="Setup" value={step} onChange={setStep} items={[step1, step2, step3]} />`, why: 'Steps in an order are not tabs. People can skip ahead and miss what is needed.', instead: `<Tabs
  label="Workspace"
  value={part}
  onChange={setPart}
  items={[
    { value: 'general', label: 'General', content: general },
    { value: 'people', label: 'People', content: people },
  ]}
/>` },
  accessibility: ['A tab list, tabs and a panel, joined so a screen reader can move between them.', 'Tab reaches the chosen tab, left and right arrows choose another, and the next Tab enters the panel.', 'The line under the chosen tab means it never relies on colour.'],
  motion: ['The line slides to the new tab, and the panels slide with it as one strip, from the side the tab is on. Neither fades.', 'What is below moves with the height of the panel.', 'With reduced motion the new panel fades in.'],
  responsive: ['When they do not fit they scroll sideways, and the last one in view is cut so people can tell.', 'Each tab is at least 44 high on touch screens.'],
  performance: ['Only the chosen part is drawn. Keep what people have typed in your own state, not inside a part.'],
  notesForAI: ['Keep the chosen part in the address, so Back and sharing work.', 'If one part holds nearly everything, drop the tabs.', 'Never put Tabs inside Tabs.', 'Only the open part is on the page. Keep drafts, loaded lists and running work above Tabs, or they are lost on a change of tab.'],
};
