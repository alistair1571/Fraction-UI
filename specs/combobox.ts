import type { Spec } from './types.ts';

export const combobox: Spec = {
  name: 'Combobox', status: 'built',
  purpose: 'Finds one answer, or several, in a long list by typing part of it.',
  useWhen: ['People know the answer and would sooner type it than look for it: a customer, a town, a product.', 'The list is long, or comes from a server.', 'Several answers from a list that is too long for ChipGroup.'],
  avoidWhen: [
    { when: 'There are fewer than about seven answers.', use: 'RadioGroup' },
    { when: 'People do not know the answers and need to read them.', use: 'Select' },
    { when: 'Several can be picked from about ten or fewer.', use: 'ChipGroup' },
    { when: 'Any words will do, not only ones from a list.', use: 'TagInput' },
  ],
  variants: [
    { name: 'one', use: 'The default. The field holds the chosen answer.' },
    { name: 'several', use: 'Chosen answers sit in the field, each with a cross. The list stays open while people pick.' },
    { name: 'from a server', use: 'With onSearch. For lists too long to send at once.' },
  ],
  states: [
    { name: 'default', behaviour: 'Same edge and height as Input, with a chevron at the end.' },
    { name: 'typing', behaviour: 'The list narrows. The letters that match are heavier. The first match is ready for Enter.' },
    { name: 'looking', behaviour: 'With onSearch, the last results stay until the new ones come. A small spinner takes the chevron’s place.' },
    { name: 'no match', behaviour: 'Says No match for “Hallum”, in the list. Never an empty box.' },
    { name: 'could not look', behaviour: 'Says that the search failed and offers Try again, in the list.' },
    { name: 'left unfinished', behaviour: 'Text that was not chosen goes back to the last answer, so nothing half typed is saved.' },
    { name: 'error', behaviour: 'Edge in the negative colour. Comes from FormField.' },
    { name: 'disabled', behaviour: 'Sunken fill, muted, cannot be opened.' },
  ],
  required: {
    loading: { state: 'looking' },
    empty: { state: 'no match' },
    error: { state: 'could not look' },
  },
  keyboard: [
    { keys: ['↓', '↑'], does: 'Opens the list, then moves through it.' }, { keys: ['Page Up', 'Page Down'], does: 'Moves by eight.' }, { keys: ['Enter'], does: 'Chooses the line. With several, the list stays open.' },
    { keys: ['Backspace'], does: 'With several and nothing typed, picks out the last answer, then removes it.' }, { keys: ['Esc'], does: 'Closes the list and drops what was typed.' },
  ],
  props: [
    { name: 'value', type: 'string | null | string[]', required: true, note: 'The chosen answer, or null. A list when several is set.' },
    { name: 'onChange', type: '(value: string | null | string[]) => void', required: true, note: 'Gets the same shape as value.' },
    { name: 'options', type: '{ value: string; label: string; detail?: string; disabled?: boolean }[]', required: true, note: 'All of them, or the latest results when onSearch is set.' },
    { name: 'several', type: 'boolean', default: 'false', note: 'Takes more than one answer.' },
    { name: 'onSearch', type: '(text: string) => Promise<void>', note: 'Fetch results for this text and update options. Called after a pause in typing.' },
    { name: 'label', type: 'string', note: 'Only without a FormField. Read aloud, not shown.' },
    { name: 'placeholder', type: 'string', note: 'What can be typed: Name or postcode.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Not available now.' },
  ],
  tokens: ['border.card', 'border.control', 'border.divider', 'border.focus', 'color.action', 'color.canvas', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.onAction', 'color.soft', 'color.sunken', 'color.surface', 'color.tray', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.leaveSmall', 'motion.move', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.card', 'radius.control', 'radius.sheet', 'radius.tag', 'shadow.control', 'shadow.overlay', 'size.controlLg', 'size.controlMd', 'size.controlSm', 'size.iconLg', 'size.iconMd', 'size.row', 'space.group', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.body', 'text.caption', 'text.strong'],
  usage: `<FormField label="Customer">
  <Combobox value={customer} onChange={setCustomer} options={customers} placeholder="Name or postcode" />
</FormField>`,
  examples: [
    { title: 'Several answers', code: `<FormField label="Who should hear about this?">
  <Combobox several value={people} onChange={setPeople} options={team} />
</FormField>` },
    { title: 'A list on a server', code: `<FormField label="Product">
  <Combobox
    value={product}
    onChange={setProduct}
    options={found}
    onSearch={findProducts}
  />
</FormField>` },
  ],
  wrong: { code: `<Input type="search" label="Customer" value={text} onChange={setText} />
{matches.map((m) => <Card key={m.id} title={m.name} onPress={() => pick(m)} />)}`, why: 'A search box with results drawn below by hand. Arrow keys do nothing and a screen reader is never told that there are results.', instead: `<FormField label="Customer">
  <Combobox value={customer} onChange={setCustomer} options={customers} />
</FormField>` },
  accessibility: ['A combobox with a listbox. How many match is announced after a pause, not at every letter.', 'Arrow keys move, Enter chooses, Escape closes and keeps the last answer.', 'With several, Backspace in an empty field moves to the last answer first and removes it on the second press.', 'Each cross is named for what it removes: Remove Ada Marlow.'],
  motion: ['The list unrolls down from the field, and its height follows the matches. One highlight travels between them.', 'Tags pop in, shrink away, and the rest close up.', 'With reduced motion everything only fades.'],
  responsive: ['On phones it opens from the bottom, nearly full height, with the field at the top, so the keyboard never covers the results.', 'With several, the field grows to fit its answers. Above three lines it scrolls.'],
  performance: ['Only the first 50 matches are drawn, with a line that says to type more.', 'An older search that comes back late is ignored.'],
  notesForAI: ['Match the start of any word, and ignore capitals and accents. The component does this unless onSearch is set.', 'Put what tells two alike answers apart in detail: a town, an email.', 'Do not add a None option. Clearing the field gives null.'],
};
