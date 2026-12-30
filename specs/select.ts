import type { Spec } from './types.ts';

export const select: Spec = {
  name: 'Select', status: 'built',
  purpose: 'Picks one answer from a known list that is too long to show at once.',
  useWhen: ['One choice from about seven or more: a country, a category, a person.', 'A short list in a tight place, such as a table or toolbar.'],
  avoidWhen: [
    { when: 'There are fewer than about seven answers and room to show them.', use: 'RadioGroup' },
    { when: 'It switches between two to four views.', use: 'SegmentedControl' },
    { when: 'Several answers can be picked.', use: 'ChipGroup' },
    { when: 'It is a list of actions, not answers.', use: 'Menu' },
  ],
  variants: [
    { name: 'default', use: 'Looks like Input, with a chevron at the end.' },
    { name: 'with details', use: 'Options carry a second line, when the names alone are not enough.' },
    { name: 'searchable', use: 'A search box appears by itself above 12 options.' },
  ],
  states: [
    { name: 'default', behaviour: 'Same edge, height and text as Input, so the two line up in a form.' },
    { name: 'empty', behaviour: 'Shows the placeholder in muted text.' },
    { name: 'open', behaviour: 'The field itself has grown down round the list. What was chosen stays where it was, at the top, and a check stands beside it in the list. With no room below it grows up. After about eight options it scrolls.' },
    { name: 'focus', behaviour: 'Focus ring, as on Input.' },
    { name: 'error', behaviour: 'Edge in the negative colour. Comes from FormField.' },
    { name: 'disabled', behaviour: 'Sunken fill, muted, cannot be opened.' },
  ],
  required: {
    loading: { page: 'Turn it off with disabled until its choices are here.' },
    empty: { state: 'empty' },
    error: { state: 'error' },
  },
  keyboard: [
    { keys: ['↓', 'Enter', 'Space'], does: 'Opens the list.' }, { keys: ['↑', '↓'], does: 'Moves through the options.' }, { keys: ['Home', 'End'], does: 'Moves to the first or last option.' },
    { keys: ['A–Z'], does: 'Jumps to an option by name. With more than 12 options, searches.' }, { keys: ['Enter'], does: 'Chooses the option.' }, { keys: ['Esc'], does: 'Closes the list and changes nothing.' },
  ],
  props: [
    { name: 'value', type: 'string | null', required: true, note: 'The chosen option. null when nothing is chosen.' },
    { name: 'onChange', type: '(value: string) => void', required: true, note: 'Gets the option’s value.' },
    { name: 'options', type: '{ value: string; label: string; detail?: string; disabled?: boolean }[]', required: true, note: 'In an order people expect. Alphabetical if there is no better one.' },
    { name: 'label', type: 'string', note: 'Only without a FormField. Read aloud, not shown.' },
    { name: 'placeholder', type: 'string', default: "'Choose one'", note: 'Shown until something is chosen.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Not available now.' },
  ],
  tokens: ['border.card', 'border.control', 'border.divider', 'border.focus', 'color.action', 'color.canvas', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.sunken', 'color.surface', 'color.tray', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.leaveSmall', 'motion.move', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.card', 'radius.control', 'radius.sheet', 'shadow.control', 'shadow.overlay', 'size.controlLg', 'size.controlMd', 'size.row', 'space.group', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.body', 'text.caption', 'text.strong'],
  usage: `<FormField label="Country">
  <Select value={country} onChange={setCountry} options={countries} />
</FormField>`,
  examples: [
    { title: 'Options that need a second line', code: `<FormField label="Collect from">
  <Select value={shop} onChange={setShop} options={shops} />
</FormField>` },
    { title: 'In a toolbar', code: `<Select label="Sort by" value={sort} onChange={setSort} options={sorts} />` },
  ],
  wrong: { code: `<Select value={plan} onChange={setPlan} options={['Monthly', 'Yearly']} />`, why: 'Two answers hidden behind a press. People have to open it to learn there are only two.', instead: `<RadioGroup
  label="Pay"
  value={plan}
  onChange={setPlan}
  options={[
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' },
  ]}
/>` },
  accessibility: ['A combobox that opens a listbox, named by FormField or label.', 'Arrow keys move, Enter chooses, Escape closes and changes nothing. Typing letters jumps to a match.', 'Focus returns to the control when the list closes.', 'The chosen option has a check as well as its position, so it never relies on colour.'],
  motion: ['The edge of the field grows round the list and the chevron turns. One highlight travels between the options. It draws in again in less than half the time.', 'A new choice rolls into place at the top.', 'On a phone it slides up from the bottom.', 'With reduced motion the list fades in, already open.'],
  responsive: ['On phones the list opens from the bottom of the screen, with rows at least 48 high. In an app it always does, tablets included.', 'On wide web screens it opens upwards when there is no room below.'],
  performance: ['Options are drawn only while the list is open.', 'On web every option is drawn at once. Above a few hundred, use a search screen instead.', 'For lists that come from a server, use a search screen instead.'],
  notesForAI: ['Count the options first. Under seven is usually RadioGroup.', 'Do not choose a default for people when the choice matters. Leave value null.', 'Never add an option called Select or None to stand for empty. That is the placeholder.', 'It lies over the page, so what is under it does not move. Combobox and DatePicker open a panel under the field instead, because people type in those.'],
};
