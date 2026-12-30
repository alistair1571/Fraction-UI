import type { Spec } from './types.ts';

export const detailsList: Spec = {
  name: 'DetailsList', status: 'built',
  purpose: 'The facts about one thing: a name and its value, line by line.',
  useWhen: ['The details of an order, a customer or a file, mostly to be read.', 'Values can be long, or are wanted for copying.'],
  avoidWhen: [
    { when: 'Each line opens something or holds a control.', use: 'ListRow' },
    { when: 'The same facts are compared across many things.', use: 'Table' },
    { when: 'All of it is being changed.', use: 'FormField' },
  ],
  variants: [
    { name: 'one column', use: 'The default. Names on the left, values beside them.' },
    { name: 'two columns', use: 'With columns={2}. For eight facts or more, on a wide page.' },
  ],
  states: [
    { name: 'default', behaviour: 'Names muted in a column of even width. Values in the ink colour, starting on one line.' },
    { name: 'no value', behaviour: 'Says so in the muted colour: Not set. Never an empty space.' },
    { name: 'can be copied', behaviour: 'With copy. A small copy button follows the value, on hover with a mouse and always on touch.' },
    { name: 'can be changed', behaviour: 'With show and an InlineEdit. The value turns into a field where it stands.' },
    { name: 'loading', behaviour: 'The names stay, and grey lines take the place of the values.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { state: 'no value' },
    error: { page: 'Put an Alert with Try again in its place.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves through the links, the copy buttons and what can be changed. A copy button shows as it is reached.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'Names it for screen readers: Details of order 2207.' },
    { name: 'items', type: '{ label: string; value?: string | null; show?: ReactNode; copy?: boolean; href?: string }[]', required: true, note: 'show is for a Badge, an Avatar or an InlineEdit, in place of value.' },
    { name: 'columns', type: '1 | 2', default: '1', note: 'Two only on a wide page.' },
    { name: 'loading', type: 'boolean', default: 'false', note: 'Before the values arrive.' },
  ],
  tokens: ['border.focus', 'color.focus', 'color.ink', 'color.inkMuted', 'color.sunken', 'radius.tag', 'space.block', 'space.group', 'space.pair', 'text.small', 'text.strong', 'motion.effect', 'motion.effectFast', 'motion.moveFast'],
  usage: `<Card title="Order 2207">
  <DetailsList
    label="Details of order 2207"
    items={[
      { label: 'Customer', value: 'Pier Studio', href: '/customers/pier' },
      { label: 'Placed', value: '22 December 2026' },
      { label: 'Send to', value: '14 Mill Lane, Derby, DE1 2AB', copy: true },
      { label: 'Tracking', value: null },
    ]}
  />
</Card>`,
  examples: [
    { title: 'With one that can be changed', code: `<DetailsList
  label="Project details"
  items={[
    { label: 'Name', show: <InlineEdit label="Name" value={name} onSave={saveName} /> },
    { label: 'Stage', show: <Badge label="On time" tone="positive" /> },
  ]}
/>` },
  ],
  wrong: { code: `<Card><Text kind="micro">STATUS</Text><Text kind="figure">Sent</Text></Card>
<Card><Text kind="micro">CUSTOMER</Text><Text kind="figure">Pier Studio</Text></Card>`, why: 'A box for each fact. They take a screen to say what four lines could.', instead: `<DetailsList label="Order" items={[{ label: 'Status', value: 'Sent' }, { label: 'Customer', value: 'Pier Studio' }]} />` },
  accessibility: ['A real list of names and values, so each value is read with its name.', 'Copy is named after its line: Copy Send to.', 'Not set is read as words.'],
  motion: ['When a value changes, the old one slips up and the new one takes its place. Figures roll.', 'The copy icon turns into a tick, with no toast.'],
  responsive: ['On a phone the name goes above its value, and two columns become one.'],
  performance: ['Nothing to fetch, and nothing runs until a value changes.'],
  notesForAI: ['Order by what people look for, not by how it is stored.', 'Names are one to three words, with no colon.', 'Leave out what is already in the title of the page.', 'Over about 12 lines, make two lists with a title each.'],
};
