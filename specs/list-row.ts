import type { Spec } from './types.ts';

export const listRow: Spec = {
  name: 'ListRow', status: 'built',
  purpose: 'One line in a list: what it is on the left, its value or control on the right.',
  useWhen: ['Settings, records, transactions and search results.', 'Any repeated item with a title and up to three more facts.'],
  avoidWhen: [
    { when: 'People compare many columns.', use: 'Table' },
    { when: 'Each item leads with a picture.', use: 'Card' },
    { when: 'People choose one of the rows.', use: 'RadioGroup' },
  ],
  variants: [
    { name: 'static', use: 'No href or onPress. Shows a fact.' },
    { name: 'navigates', use: 'With href. Shows a chevron.' },
    { name: 'acts', use: 'With onPress. No chevron.' },
    { name: 'holds a control', use: 'With trailing, such as a Switch. The row itself is not pressable.' },
  ],
  states: [
    { name: 'default', behaviour: 'No background of its own.' },
    { name: 'hover', behaviour: 'Web only, pressable rows only. Sunken background.' },
    { name: 'pressed', behaviour: 'Sunken background, edge to edge.' },
    { name: 'focus', behaviour: 'Focus ring inside the row edges on web. Native uses the system’s own.' },
    { name: 'disabled', behaviour: 'Muted, not pressable. detail says why.' },
    { name: 'swiped', behaviour: 'With actions, on a phone. The row slides to the left and uncovers them. Only one row is open at a time.' },
    { name: 'swiped all the way', behaviour: 'Does the first action, and the row leaves. A negative one never happens this way: it needs a press.' },
    { name: 'actions with a mouse', behaviour: 'A More button appears at the end of the row on hover and focus. It holds the same actions.' },
  ],
  required: {
    loading: { page: 'Use a Skeleton of rows.' },
    empty: { page: 'With no rows, put an EmptyState in place of the List.' },
    error: { page: 'Say what went wrong beside it. It only goes back to how it was.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the next row that can be pressed, or to the control inside a row.' }, { keys: ['Enter'], does: 'Opens the row, with href or onPress.' }, { keys: ['Space'], does: 'Presses the row, with onPress.' }, { keys: ['Tab', 'Enter'], does: 'With actions, Tab goes on to More at the end of the row, and Enter opens it.' }],
  props: [
    { name: 'title', type: 'string', required: true, note: 'What the row is.' },
    { name: 'detail', type: 'string', note: 'One supporting line under the title.' },
    { name: 'detailTone', type: "'muted' | 'positive' | 'negative' | 'caution'", default: "'muted'", note: 'Colours detail. For a status on a row whose right side is a control.' },
    { name: 'value', type: 'string', note: 'Right side, equal-width digits.' },
    { name: 'valueDetail', type: 'string', note: 'Line under the value.' },
    { name: 'valueTone', type: "'muted' | 'positive' | 'negative' | 'caution'", default: "'muted'", note: 'Colours valueDetail only.' },
    { name: 'leading', type: 'ReactNode', note: 'An Avatar or Icon. All rows in a list have one, or none do.' },
    { name: 'trailing', type: 'ReactNode', note: 'One control, in place of value.' },
    { name: 'href', type: 'string', note: 'Goes somewhere.' },
    { name: 'onPress', type: '() => void', note: 'Does something. Never with href.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Needs a detail that explains it.' },
    { name: 'actions', type: "{ label: string; icon: IconName; tone?: 'negative'; onPress: () => void | Promise<boolean | void> }[]", note: 'Behind the row on a phone, and in a Menu at its end with a mouse. The first is the most used. Three at most.' },
  ],
  parts: [{ name: 'List', purpose: 'Wraps the rows. Draws the dividers, so no row needs to know whether it is first.', props: [
    { name: 'children', type: 'ReactNode', required: true, note: 'ListRows.' },
    { name: 'label', type: 'string', required: true, note: 'Names the list for screen readers.' },
    { name: 'dividers', type: 'boolean', default: 'true', note: 'Lines between rows.' },
  ] }],
  tokens: ['border.divider', 'border.focus', 'color.canvas', 'color.caution', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.positive', 'color.sunken', 'color.surface', 'size.controlSm', 'size.row', 'space.group', 'space.inset', 'space.pair', 'space.related', 'text.caption', 'text.micro', 'text.strong', 'motion.effectFast', 'motion.move', 'motion.moveFast'],
  usage: `<Card inset="none">
  <List label="Account">
    <ListRow title="Plan" value="Team" href="/plan" />
    <ListRow title="Next invoice" detail="Due 4 March" value="£48.00" href="/invoices" />
  </List>
</Card>`,
  examples: [
    { title: 'With a change', code: `<ListRow
  title="Rent"
  detail="Flat 2"
  value="£1,150"
  valueDetail="+£50 since May"
  valueTone="positive"
/>` },
    { title: 'With a control', code: `<ListRow
  title="Email receipts"
  detail="Sent to your billing address"
  trailing={<Switch label="Email receipts" value={on} onChange={setOn} />}
/>` },
    { title: 'With things to do to it', code: `<ListRow
  title="Pier Studio"
  detail="Can we move the visit to Friday?"
  href="/messages/pier"
  actions={[
    { label: 'Archive', icon: 'check', onPress: archive },
    { label: 'Delete', icon: 'delete', tone: 'negative', onPress: remove },
  ]}
/>` },
  ],
  wrong: { code: `<Card><ListRow title="Plan" /></Card>
<Card><ListRow title="Invoices" /></Card>`, why: 'A card around every row. Rows of the same kind belong in one List.', instead: `<Card inset="none">
  <List label="Account">
    <ListRow title="Plan" />
    <ListRow title="Invoices" />
  </List>
</Card>` },
  accessibility: ['The row is one stop, read as title, detail, value, value detail.', 'A row with a control is not pressable itself, so there are never two targets in one.', 'List is a real list with a name. On web, screen readers also give each row its position.', 'A screen reader gets actions with no swipe: on the row in an app, and in the More menu on the web.'],
  motion: ['The background changes colour, and the chevron moves a little in the direction it leads.', 'Rows do not animate in one after another.', 'With actions, the row follows the finger and they widen behind it. Past the halfway point the first one fills the space, with a small tap in the hand if the app passes tap to DesignSystem.', 'Let go early and it springs shut, with the speed of the finger in an app. A row that goes folds away, and the ones below close the gap.'],
  responsive: ['The title wraps to two lines before the value moves.', 'With very large text the value drops under the title.'],
  performance: ['Over 50 rows, use a virtualised list with ListRow as the item.', 'Keep row props simple so unchanged rows can skip rendering.'],
  notesForAI: ['Four facts at most: title, detail, value, valueDetail. More means a detail screen.', 'Never build a row from Stack and Text.', 'Do not add a chevron. href does it.', 'A coloured detail must say the status in words: Overdue since 08:00.', 'A row opens something or holds a control, never both. If it opens, put its actions in what it opens.', 'One tone in a row. Use valueTone or detailTone, not both.', 'actions are for lists that people clear, such as messages and tasks. Not for settings or records.', 'Every action must also be in what the row opens, as many people never find a swipe. Follow it with a Toast that offers Undo, not a question.'],
};
