import type { Spec } from './types.ts';

export const addressFinder: Spec = {
  name: 'AddressFinder', status: 'built',
  purpose: 'Finds a full address from a postcode or first line, with a way to type it by hand.',
  useWhen: ['Delivery, billing and home addresses.'],
  avoidWhen: [
    { when: 'Only a town or an area is needed.', use: 'Combobox' },
    { when: 'It is one of a few saved addresses.', use: 'RadioGroup' },
    { when: 'You have no address service to ask. Use a field for each part.', use: 'FormField' },
  ],
  variants: [
    { name: 'find', use: 'The default. One field that finds as people type.' },
    { name: 'by hand', use: 'Separate fields, one press away and never hidden.' },
  ],
  states: [
    { name: 'empty', behaviour: 'One field: Postcode or first line. Enter it by hand is under it.' },
    { name: 'finding', behaviour: 'Matches in a list under the field. A street or building with many homes opens to show them.' },
    { name: 'no match', behaviour: 'Says so, and offers to enter it by hand, with what was typed already in place.' },
    { name: 'could not look', behaviour: 'Says that finding addresses is not working and opens the fields. Nobody is ever stuck.' },
    { name: 'chosen', behaviour: 'The address written out in full, as on an envelope, with Change.' },
    { name: 'by hand', behaviour: 'Address line 1, line 2 (optional), town and postcode.' },
    { name: 'error', behaviour: 'The message under it. When by hand, under the part that is wrong.' },
  ],
  required: {
    loading: { state: 'finding' },
    empty: { state: 'no match' },
    error: { state: 'could not look' },
  },
  keyboard: [{ keys: ['↓', '↑'], does: 'Moves through the matches.' }, { keys: ['Enter'], does: 'Chooses an address, or opens a street.' }, { keys: ['Esc'], does: 'Closes the list.' }, { keys: ['Tab'], does: 'Moves on to Enter it by hand.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'Which address: Delivery address. Shown.' },
    { name: 'value', type: '{ line1: string; line2?: string; town: string; postcode: string; country?: string } | null', required: true, note: 'null until there is one.' },
    { name: 'onChange', type: '(value: { line1: string; line2?: string; town: string; postcode: string; country?: string } | null) => void', required: true, note: 'Gets the whole address.' },
    { name: 'find', type: '(text: string, inside?: string) => Promise<{ id: string; label: string; detail?: string; more?: boolean }[]>', required: true, note: 'Asks your server for matches. more marks a street or building to look inside.' },
    { name: 'get', type: '(id: string) => Promise<{ line1: string; line2?: string; town: string; postcode: string; country?: string }>', required: true, note: 'The full address of the one picked.' },
    { name: 'hint', type: 'string', note: 'What people need to know first, such as where you deliver.' },
    { name: 'error', type: 'string', note: 'What is wrong and how to fix it.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Not available now.' },
  ],
  tokens: ['border.card', 'border.control', 'border.divider', 'border.focus', 'color.action', 'color.canvas', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.sunken', 'color.surface', 'color.tray', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.leaveSmall', 'motion.move', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.card', 'radius.control', 'radius.sheet', 'radius.tag', 'shadow.control', 'shadow.overlay', 'size.controlLg', 'size.controlMd', 'size.iconMd', 'size.row', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.body', 'text.caption', 'text.strong'],
  usage: `<AddressFinder
  label="Delivery address"
  value={address}
  onChange={setAddress}
  find={findAddress}
  get={getAddress}
/>`,
  examples: [
    { title: 'With an error', code: `<AddressFinder
  label="Delivery address"
  hint="We deliver in England and Wales"
  error="We cannot deliver to the Isle of Man yet"
  value={address}
  onChange={setAddress}
  find={findAddress}
  get={getAddress}
/>` },
  ],
  wrong: { code: `<Input type="postcode" label="Postcode" value={postcode} onChange={setPostcode} />
<Button label="Find address" onPress={find} />
<Select label="Address" value={picked} onChange={pick} options={found} />`, why: 'Three steps, and a dead end for anyone whose home is new or missing from the list.', instead: `<AddressFinder label="Delivery address" value={address} onChange={setAddress} find={findAddress} get={getAddress} />` },
  accessibility: ['A combobox with a listbox, with the same keys as Combobox.', 'A street that opens says so: Mill Lane, 24 addresses.', 'The chosen address is read as one piece, and announced.', 'Browser autofill works: the separate fields are named for it.'],
  motion: ['The list unrolls down from the field, and its height follows the matches. One highlight travels between them.', 'The fields come in from the top, one just after another. The chosen address is written out line by line.', 'With reduced motion everything only fades.'],
  responsive: ['On phones it opens from the bottom, nearly full height, with the field at the top.', 'By hand, town and postcode share a line where there is room.'],
  performance: ['Asks after a pause and at least three letters, because address services charge for each look.', 'An older answer that comes back late is ignored.'],
  notesForAI: ['Call the address service from your own server. Its key must never be in the page or the app.', 'Never make a found address the only way.', 'It has its own label, hint and error. Do not put it in a FormField.', 'The parts suit a British address. For other countries use fields.'],
};
