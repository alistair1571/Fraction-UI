import type { Spec } from './types.ts';

export const switchSpec: Spec = {
  name: 'Switch', status: 'built',
  purpose: 'Turns one setting on or off, straight away.',
  useWhen: ['Settings that take effect as soon as they are pressed.', 'At the end of a ListRow, which names it.'],
  avoidWhen: [
    { when: 'Nothing happens until a form is saved.', use: 'Checkbox' },
    { when: 'The two answers are not on and off, such as miles and kilometres.', use: 'SegmentedControl' },
    { when: 'It starts something, such as a sync.', use: 'Button' },
  ],
  variants: [
    { name: 'default', use: 'One size and one look, everywhere.' },
  ],
  states: [
    { name: 'off', behaviour: 'Sunken track with a control edge, and a muted knob at the start.' },
    { name: 'on', behaviour: 'Track in the action colour, and the knob at the end.' },
    { name: 'focus', behaviour: 'Focus ring outside the track on web. Native uses the system’s own.' },
    { name: 'saving', behaviour: 'Moves at once and ignores presses until the save finishes. If it fails, set value back and say why.' },
    { name: 'disabled', behaviour: 'Sunken track. The row’s detail says why.' },
  ],
  required: {
    loading: { state: 'saving' },
    empty: { never: 'It is on or off.' },
    error: { page: 'Put value back, and say why in the row. SettingsPage has a place for it.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the switch.' }, { keys: ['Space', 'Enter'], does: 'Turns it on or off.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'What it turns on. Read aloud, not shown, because the ListRow shows it.' },
    { name: 'value', type: 'boolean', required: true, note: 'On or off.' },
    { name: 'onChange', type: '(value: boolean) => void', required: true, note: 'Gets the new value.' },
    { name: 'saving', type: 'boolean', default: 'false', note: 'Work in progress.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Not available now.' },
  ],
  tokens: ['border.control', 'border.focus', 'color.action', 'color.controlLine', 'color.focus', 'color.inkMuted', 'color.onAction', 'color.sunken', 'color.surface', 'motion.effectFast', 'motion.moveFast', 'motion.touch', 'shadow.control', 'size.iconLg', 'size.iconMd', 'space.pair'],
  usage: `<ListRow
  title="Email receipts"
  detail="Sent after each payment"
  trailing={<Switch label="Email receipts" value={on} onChange={setOn} />}
/>`,
  examples: [
    { title: 'A group of settings', code: `<Card title="Emails to you" inset="none">
  <List label="Emails to you">
    <ListRow
      title="Upcoming charge"
      detail="Three days before each payment"
      trailing={<Switch label="Upcoming charge" value={charge} onChange={setCharge} />}
    />
    <ListRow
      title="Receipts"
      detail="When a payment goes through"
      trailing={<Switch label="Receipts" value={receipts} onChange={setReceipts} />}
    />
  </List>
</Card>` },
  ],
  wrong: { code: `<Switch label="Notifications" value={on} onChange={setOn} />
<Button label="Save" onPress={save} />`, why: 'A switch says it is done, then a button says it is not. People leave without saving.', instead: `<ListRow title="Notifications" trailing={<Switch label="Notifications" value={on} onChange={saveNow} />} />` },
  accessibility: ['Switch role, announced as on or off.', 'Space changes it, and Enter too on web.', 'The target is at least 44 high on native and 24 on web.', 'On and off differ by the knob’s side and the fill, never by colour alone.'],
  motion: ['The knob slides, and stretches a little while it is pressed.', 'With reduced motion it changes sides at once.'],
  responsive: ['Never shrinks. The row’s text wraps instead.'],
  performance: ['Change value at once and save behind it, so it never feels slow.'],
  notesForAI: ['Always at the end of a ListRow with the same words as its title.', 'No Save button on a screen of switches.', 'Name the thing, not the action: Receipts, not Turn on receipts.'],
};
