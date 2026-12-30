import type { Spec } from './types.ts';

export const input: Spec = {
  name: 'Input', status: 'built',
  purpose: 'Takes typed text. Its type sets the keyboard, autofill and capitals, so people type less.',
  useWhen: ['Names, emails, amounts, codes, search and notes.'],
  avoidWhen: [
    { when: 'There are fewer than about seven known answers.', use: 'RadioGroup' },
    { when: 'The answer comes from a longer known list.', use: 'Select' },
    { when: 'It is a date.', use: 'DatePicker' },
    { when: 'It is a small whole number, such as guests.', use: 'NumberField' },
    { when: 'It is a full address.', use: 'AddressFinder' },
  ],
  variants: [
    { name: 'text', use: 'Names and anything without its own type.' },
    { name: 'email, phone, url', use: 'The matching keyboard and autofill. No capitals or autocorrect.' },
    { name: 'address, town, postcode', use: 'Autofill for each part. Postcode types in capitals.' },
    { name: 'password', use: 'Hidden, with a show button. Works with password managers.' },
    { name: 'code', use: 'One-time codes. Number keyboard, fills from messages.' },
    { name: 'number, money', use: 'Decimal keyboard, equal-width digits.' },
    { name: 'search', use: 'Search icon and a clear button.' },
    { name: 'phone from abroad', use: 'With country. The code sits at the start with a chevron, and the list of countries narrows with typing. No flags.' },
    { name: 'multiline', use: 'With lines. Grows with the text.' },
    { name: 'with names', use: 'With lines and mentions. Typing @ names a person inside the words, so that they are told.' },
    { name: 'a number to drag', use: 'With scrub and a prefix. The prefix is a handle: dragging it sideways changes the number, for work where people watch what it changes.' },
  ],
  states: [
    { name: 'default', behaviour: 'Surface fill with a control edge.' },
    { name: 'focus', behaviour: 'Focus ring, with keyboard, mouse or touch.' },
    { name: 'filled', behaviour: 'Same as default. Search shows its clear button.' },
    { name: 'error', behaviour: 'Edge in the negative colour. Comes from FormField.' },
    { name: 'read only', behaviour: 'No fill. Can be selected and copied.' },
    { name: 'disabled', behaviour: 'Sunken fill, muted, cannot be focused.' },
    { name: 'typing @', behaviour: 'A list of people opens at the caret, and narrows with each letter. In an app it opens under the field.' },
    { name: 'named', behaviour: 'The name sits in the words with a grey ground. Delete takes it out whole.' },
    { name: 'no match', behaviour: 'The list closes and @ stays an ordinary letter. An email address never opens it.' },
    { name: 'folded', behaviour: 'With folds: an icon button, named by the label.' },
    { name: 'unfolded', behaviour: 'The button widens into the field, away from the edge that it stands at, and typing can start. With something in it, it stays open. Escape empties it first and then folds it. On a phone it opens over the title beside it, and Cancel brings the title back.' },
    { name: 'dragging the prefix', behaviour: 'Right is more and left is less, one step for every 4 it moves, or ten with Shift. Small marks run along the bottom of the field.' },
    { name: 'at a limit', behaviour: 'The marks stop. Turning back starts at once, however far the hand went past. A number typed past a limit moves to it when people leave the field.' },
    { name: 'prefix pressed', behaviour: 'The number is selected, ready to type over.' },
  ],
  required: {
    loading: { page: 'Turn it off with disabled until its choices are here.' },
    empty: { state: 'default' },
    error: { state: 'error' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the field, then to its clear or show button.' }, { keys: ['Enter'], does: 'Calls onSubmit. In a multiline field it starts a new line.' }, { keys: ['/'], does: 'Opens a search that folds, if nothing else uses the key.' }, { keys: ['Esc'], does: 'Empties a search that folds, and then folds it.' }, { keys: ['↑', '↓'], does: 'With scrub, one step more or less. With Shift, ten.' }],
  props: [
    { name: 'value', type: 'string', required: true, note: 'Always a string, numbers and money too. Convert when saving.' },
    { name: 'onChange', type: '(value: string) => void', required: true, note: 'Gets the text itself, on both platforms.' },
    { name: 'type', type: "'text' | 'email' | 'phone' | 'address' | 'town' | 'postcode' | 'url' | 'password' | 'code' | 'number' | 'money' | 'search'", default: "'text'", note: 'What is being typed.' },
    { name: 'label', type: 'string', note: 'Only without a FormField. Read aloud, not shown.' },
    { name: 'placeholder', type: 'string', note: 'An example of the format. Never the label or a hint.' },
    { name: 'prefix', type: 'string', note: 'Fixed text before the value, such as £.' },
    { name: 'suffix', type: 'string', note: 'Fixed text after the value, such as kg.' },
    { name: 'country', type: 'string', note: 'With type phone. The country, such as GB. Shows its code before the number.' },
    { name: 'onCountry', type: '(country: string) => void', note: 'Someone chose another country, or typed a number from one.' },
    { name: 'lines', type: 'number', note: 'Starting height in lines. Makes it multiline.' },
    { name: 'mentions', type: '{ id: string; name: string; detail?: string; src?: string }[]', note: 'With lines. Who can be named here, those who took part lately first. Only people who can open this.' },
    { name: 'onMentions', type: '(ids: string[]) => void', note: 'Who is named in the words now. Tell them when it is sent.' },
    { name: 'onSubmit', type: '() => void', note: 'Return key pressed. Single line only.' },
    { name: 'onBlur', type: '() => void', note: 'Someone left the field. The moment to tidy or check it.' },
    { name: 'readOnly', type: 'boolean', default: 'false', note: 'Shown, not editable.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Not available now.' },
    { name: 'scrub', type: '{ min?: number; max?: number; step?: number }', note: 'With type number or money, and a prefix. Dragging the prefix sideways changes the number.' },
    { name: 'folds', type: 'boolean', default: 'false', note: 'With type search. An icon until it is pressed, and again when it is left empty.' },
  ],
  tokens: ['border.card', 'border.control', 'border.divider', 'border.focus', 'color.action', 'color.canvas', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.sunken', 'color.surface', 'color.tray', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.leaveSmall', 'motion.move', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.card', 'radius.control', 'radius.sheet', 'radius.tag', 'shadow.control', 'shadow.overlay', 'size.controlLg', 'size.controlMd', 'size.iconMd', 'size.row', 'space.group', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.body', 'text.caption', 'text.strong'],
  usage: `<FormField label="Amount">
  <Input type="money" prefix="£" value={amount} onChange={setAmount} />
</FormField>`,
  examples: [
    { title: 'Search, without a FormField', code: `<Input
  type="search"
  label="Search orders"
  placeholder="Order number or name"
  value={query}
  onChange={setQuery}
/>` },
    { title: 'A longer note', code: `<FormField label="Notes for the driver" optional>
  <Input lines={4} value={notes} onChange={setNotes} />
</FormField>` },
    { title: 'Tidied when someone leaves it', code: `<FormField label="Postcode">
  <Input
    type="postcode"
    value={postcode}
    onChange={setPostcode}
    onBlur={() => setPostcode(postcode.trim().toUpperCase())}
  />
</FormField>` },
    { title: 'Phone numbers from any country', code: `<FormField label="Mobile number" hint="Only for delivery updates">
  <Input
    type="phone"
    country={country}
    onCountry={setCountry}
    value={phone}
    onChange={setPhone}
  />
</FormField>` },
    { title: 'Naming people in a message', code: `<Input
  label="Message"
  lines={3}
  value={text}
  onChange={setText}
  mentions={team}
  onMentions={tellThem}
/>` },
    { title: 'A search that starts as its icon', code: `<Input
  type="search"
  folds
  label="Search orders"
  placeholder="Name or number"
  value={text}
  onChange={setText}
/>` },
    { title: 'A number that is also dragged', code: `<Input
  label="Width"
  type="number"
  prefix="W"
  value={width}
  onChange={setWidth}
  scrub={{ min: 1, max: 2000 }}
/>` },
  ],
  wrong: { code: `<TextInput keyboardType="numeric" style={{ borderRadius: 8 }} />`, why: 'Hand-built. No label, no error state, no autofill, and a corner that no other field shares.', instead: `<FormField label="Parcel weight">
  <Input type="number" suffix="kg" value={weight} onChange={setWeight} />
</FormField>` },
  accessibility: ['Must have a FormField around it or a label. The check fails without one.', 'Placeholder text meets 4.5:1 contrast.', 'The resting edge is quiet, under the 3:1 guideline, so a field always needs its label. Hover, the focus ring and the error edge are strong.', 'Never block pasting, codes and passwords included.', 'With scrub, the up and down arrows do the same as dragging, with Shift by ten.'],
  motion: ['The focus ring closes in on the edge, and the edge deepens under the pointer.', 'The country code rolls when it changes.', 'The list of people opens at the caret, and its marker slides between names. The ground grows under a name when it is chosen.', 'A search that folds moves its edge and not its icon. What is beside it makes room. With reduced motion it is simply open.', 'A dragged number follows the hand with no delay, and the marks move with it. They fade when it is let go. With reduced motion there are none.'],
  responsive: ['Text is at least 16, so Safari on iPhone does not zoom in.', 'On native the screen has to scroll the field above the keyboard. Input does not move it.'],
  performance: ['Controlled. For search, wait for a pause in typing before fetching and not before updating the text.'],
  notesForAI: ['With mentions, value stays plain text: Can @Asha Rao check this? Use onMentions for who, and tell them when it is sent, not while it is typed.', 'PromptBox, Comments and RichTextEditor have mentions already. Do not build it again.', 'Set type every time it is not plain text.', 'Do not reformat while someone types. Tidy it in onBlur, and again when they save.', 'Never put value in a number type. It loses what people actually typed.', 'Leave country out when every customer is in one country. A number pasted in full, such as +33 6 12 34 56 78, moves the country by itself.', 'Save a phone number in full with its code and without the leading 0, such as +447700900123. Keep the 0 while people type.', 'folds only where a field would crowd out something that matters more. If people search often, leave it open. To search the whole product use a CommandMenu. The key / opens it, if nothing else on the page uses that.', 'scrub is for editors and creative tools, where the result is on the screen. In a form it only surprises people. Keep the prefix to one letter or a symbol, with the whole word in label. One drag is one thing to undo.'],
};
