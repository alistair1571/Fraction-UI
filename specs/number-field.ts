import type { Spec } from './types.ts';

export const numberField: Spec = {
  name: 'NumberField', status: 'built',
  purpose: 'Takes a small whole amount, typed or changed one step at a time.',
  useWhen: ['How many of something: guests, copies, seats.', 'A setting that people nudge until it is right.'],
  avoidWhen: [
    { when: 'It is money, a weight or a measurement.', use: 'Input' },
    { when: 'It is a number that is not an amount, such as a card or an order number.', use: 'Input' },
    { when: 'Roughly is enough and the range is wide.', use: 'Slider' },
    { when: 'There are only two or three possible amounts.', use: 'RadioGroup' },
  ],
  variants: [
    { name: 'default', use: 'Minus, the number, plus, in one shape as tall as an Input.' },
    { name: 'sm', use: 'In a row, such as a basket. 32 high.' },
    { name: 'add', use: 'With add. An Add button that opens into minus, the number and plus, for a list of things to buy.' },
  ],
  states: [
    { name: 'default', behaviour: 'The number is centred, with equal-width digits, so it does not jump.' },
    { name: 'at a limit', behaviour: 'That button is muted and cannot be pressed. The other still can.' },
    { name: 'held down', behaviour: 'Repeats after half a second, then gets faster.' },
    { name: 'typed too high or low', behaviour: 'Moves to the nearest allowed number when people leave the field, and says so.' },
    { name: 'error', behaviour: 'Edge in the negative colour. Comes from FormField.' },
    { name: 'disabled', behaviour: 'Sunken fill, muted, nothing can be pressed.' },
    { name: 'none yet', behaviour: 'With add. One button that says Add.' },
    { name: 'added', behaviour: 'With add. The button opens sideways into minus, 1 and plus. Plus is where the finger was.' },
    { name: 'one left', behaviour: 'With add. Minus turns into a bin, so people see that it will go. Taken out, it closes back to Add.' },
    { name: 'at the most', behaviour: 'With add. Plus is muted, and it says why: 3 left.' },
    { name: 'saving', behaviour: 'A quiet line under the number. It can still be pressed.' },
  ],
  required: {
    loading: { state: 'saving' },
    empty: { state: 'none yet' },
    error: { state: 'error' },
  },
  keyboard: [{ keys: ['↑', '↓'], does: 'One step up or down.' }, { keys: ['Page Up', 'Page Down'], does: 'Ten steps.' }, { keys: ['Home', 'End'], does: 'The lowest or the highest.' }, { keys: ['0–9'], does: 'Types a number. It is checked on leaving.' }],
  props: [
    { name: 'value', type: 'number | null', required: true, note: 'null only while the field is empty.' },
    { name: 'onChange', type: '(value: number | null) => void', required: true, note: 'Always within min and max.' },
    { name: 'min', type: 'number', default: '0', note: 'The lowest allowed.' },
    { name: 'max', type: 'number', note: 'The highest allowed. Say why in the hint.' },
    { name: 'step', type: 'number', default: '1', note: 'How much each press changes.' },
    { name: 'unit', type: 'string', note: 'A short word after the number, such as nights.' },
    { name: 'size', type: "'sm' | 'lg'", default: "'lg'", note: 'sm only inside a row.' },
    { name: 'label', type: 'string', note: 'Only without a FormField. Read aloud, not shown.' },
    { name: 'add', type: 'string', note: 'The word on the button while the value is 0: Add. Needs min 0.' },
    { name: 'saving', type: 'boolean', default: 'false', note: 'A quiet line while it is being saved.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Not available now.' },
  ],
  tokens: ['border.card', 'border.control', 'border.focus', 'color.action', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.negative', 'color.onAction', 'color.sunken', 'color.surface', 'color.tray', 'motion.effect', 'motion.effectFast', 'motion.move', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.control', 'radius.tag', 'shadow.control', 'size.controlLg', 'size.controlMd', 'size.controlSm', 'space.group', 'space.pair', 'space.related', 'space.tight', 'text.body', 'text.button', 'text.caption', 'text.strong'],
  usage: `<FormField label="Guests" hint="The table seats eight">
  <NumberField value={guests} onChange={setGuests} min={1} max={8} />
</FormField>`,
  examples: [
    { title: 'In a basket', code: `<ListRow
  title="Oak shelf"
  detail="£64.00 each"
  trailing={
    <NumberField
      size="sm"
      label="How many oak shelves"
      value={count}
      onChange={setCount}
      min={1}
    />
  }
/>` },
    { title: 'Added from a list', code: `<NumberField add="Add" label="Sourdough" value={loaves} onChange={setLoaves} max={12} />` },
  ],
  wrong: { code: `<NumberField value={price} onChange={setPrice} step={0.01} />`, why: 'Nobody reaches £48.50 one penny at a time. The buttons only take up room.', instead: `<FormField label="Price">
  <Input type="money" prefix="£" value={price} onChange={setPrice} />
</FormField>` },
  accessibility: ['A spin button. Arrow keys change by one step, Page Up and Page Down by ten, Home and End go to the limits.', 'The two buttons are left out of the Tab order, because the arrow keys do the same.', 'The new number is announced, once, when a held button is let go.'],
  motion: ['Digits roll up or down to the new number.', 'At either end it shakes once, so people feel that there is no more.', 'With add, the shape opens from the edges of the button, and the word gives way to the number.', 'With reduced motion the number changes at once.'],
  responsive: ['As wide as it needs, not as wide as the form.', 'On native the buttons are at least 44 to press, whatever the size looks like.'],
  performance: ['Save after people stop pressing, not at every step.'],
  notesForAI: ['Turning the mouse wheel over it does nothing, on purpose. Do not add that.', 'In a basket use the ordinary one with a Remove beside it, not 0 and not add.', 'add is for things that are bought several at a time. For a sofa use a Button. Product Card has it already, with onAdd.', 'With add it keeps one width, so nothing around it moves.', 'Start from the most likely number, not from 0.'],
};
