import type { Spec } from './types.ts';

export const chipGroup: Spec = {
  name: 'ChipGroup', status: 'built',
  purpose: 'Narrows a list by turning any number of filters on.',
  useWhen: ['Filters above a list or a set of results.', 'Picking several short things, such as days of the week.'],
  avoidWhen: [
    { when: 'Exactly one is always on.', use: 'SegmentedControl' },
    { when: 'It only shows a status.', use: 'Badge' },
    { when: 'Each one does something, such as sending a reply.', use: 'Button' },
    { when: 'The choices need explaining.', use: 'Checkbox' },
  ],
  variants: [
    { name: 'default', use: 'Words only.' },
    { name: 'with counts', use: 'How many results each filter leaves.' },
  ],
  states: [
    { name: 'off', behaviour: 'Surface fill with a control edge.' },
    { name: 'on', behaviour: 'Filled with the action colour, with a check before the word.' },
    { name: 'hover', behaviour: 'Web only. The edge turns to ink.' },
    { name: 'pressed', behaviour: 'Shrinks to 98%, as Button does.' },
    { name: 'focus', behaviour: 'Focus ring outside the edge on web.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { page: 'With no choices, show a sentence in its place that says why.' },
    error: { never: 'Any choice in it is allowed. Say what a filter found in the list below.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the next chip.' }, { keys: ['Space', 'Enter'], does: 'Turns the chip on or off.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'What is being filtered. Read aloud, not shown.' },
    { name: 'value', type: 'string[]', required: true, note: 'The ones that are on. An empty list means no filter.' },
    { name: 'onChange', type: '(value: string[]) => void', required: true, note: 'Gets the whole new list.' },
    { name: 'options', type: '{ value: string; label: string; count?: number }[]', required: true, note: 'One or two words each.' },
    { name: 'scroll', type: 'boolean', default: 'false', note: 'One line that scrolls sideways. For a phone with many filters.' },
  ],
  tokens: ['border.control', 'border.focus', 'color.action', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.onAction', 'color.surface', 'radius.button', 'size.controlSm', 'space.group', 'space.related', 'space.tight', 'text.button', 'motion.effectFast', 'motion.moveFast', 'motion.touch'],
  usage: `<ChipGroup
  label="Status"
  value={status}
  onChange={setStatus}
  options={[
    { value: 'unpaid', label: 'Unpaid', count: 4 },
    { value: 'late', label: 'Late', count: 1 },
    { value: 'paid', label: 'Paid', count: 38 },
  ]}
/>`,
  examples: [
    { title: 'Days of the week', code: `<ChipGroup label="Collection days" value={days} onChange={setDays} options={weekdays} />` },
  ],
  wrong: { code: `<ChipGroup label="Tags" value={[]} onChange={() => {}} options={tags} />`, why: 'Chips that do nothing. They look pressable, so people press them.', instead: `<ChipGroup label="Tags" value={tags} onChange={setTags} options={allTags} />` },
  accessibility: ['A named group of toggle buttons, each announced as pressed or not.', 'Tab moves between chips. Space and Enter change one.', 'On is shown by a check as well as the fill.', 'When results change, say how many there are in a live region near the list.'],
  motion: ['The fill changes colour, and a chip springs back when let go. When chips come or go, the others move to their new places.', 'Chips never change order because one was pressed.'],
  responsive: ['Wraps onto more lines unless scroll is set.', 'With scroll, the last visible chip is cut so people can see there are more.'],
  performance: ['Filter what is already loaded straight away, and fetch the rest behind it.'],
  notesForAI: ['No chip called All. An empty value already means all.', 'Keep the order fixed. Do not move chosen chips to the front.', 'More than about eight means the filters belong on their own screen.'],
};
