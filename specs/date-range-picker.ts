import type { Spec } from './types.ts';

export const dateRangePicker: Spec = {
  name: 'DateRangePicker', status: 'built',
  purpose: 'Takes a first and last day, on one calendar.',
  useWhen: ['A stay, a holiday or a hire, where the two days depend on each other.', 'The dates a report covers.'],
  avoidWhen: [
    { when: 'It is one day.', use: 'DatePicker' },
    { when: 'There are only a few usual ranges, such as last month.', use: 'SegmentedControl' },
    { when: 'The two dates have nothing to do with each other. Use two of these.', use: 'DatePicker' },
  ],
  variants: [
    { name: 'default', use: 'Two dates in one field, with a calendar button at the end.' },
    { name: 'with quick picks', use: 'With picks. Usual ranges beside the calendar, for reports.' },
  ],
  states: [
    { name: 'empty', behaviour: 'Says what each half is for, in muted text: Arrive, Leave.' },
    { name: 'first chosen', behaviour: 'The first day is filled. The days up to the pointer are shaded, and the field waits on the second half.' },
    { name: 'both chosen', behaviour: 'Both ends filled, the days between shaded. The calendar stays open until Done or a press outside.' },
    { name: 'second is earlier', behaviour: 'It becomes the new first day. Never an error.' },
    { name: 'typed', behaviour: 'Either half can be typed, as in DatePicker.' },
    { name: 'error', behaviour: 'Edge in the negative colour. Comes from FormField.' },
    { name: 'disabled', behaviour: 'Sunken fill, muted, cannot be opened.' },
  ],
  required: {
    loading: { page: 'Turn it off with disabled until its choices are here.' },
    empty: { state: 'empty' },
    error: { state: 'error' },
  },
  keyboard: [{ keys: ['↓'], does: 'Opens the calendar for that half.' }, { keys: ['←', '→', '↑', '↓'], does: 'Moves by a day or a week.' }, { keys: ['Page Up', 'Page Down'], does: 'Moves by a month. With Shift, by a year.' }, { keys: ['Enter'], does: 'Chooses the first day, then the last.' }, { keys: ['Esc'], does: 'Closes the calendar.' }],
  props: [
    { name: 'value', type: '{ start: string | null; end: string | null }', required: true, note: 'Each YYYY-MM-DD, or null.' },
    { name: 'onChange', type: '(value: { start: string | null; end: string | null }) => void', required: true, note: 'Also called with only a start. Check both before using it.' },
    { name: 'names', type: '[string, string]', default: "['Start', 'End']", note: 'What each half is called: Arrive and Leave.' },
    { name: 'min', type: 'string', note: 'First day allowed, YYYY-MM-DD.' },
    { name: 'max', type: 'string', note: 'Last day allowed, YYYY-MM-DD.' },
    { name: 'unavailable', type: '(day: string) => boolean', note: 'Days that cannot be in the range.' },
    { name: 'picks', type: '{ label: string; start: string; end: string }[]', note: 'Usual ranges. Four at most.' },
    { name: 'locale', type: 'string', default: "'en-GB'", note: 'Order of day and month, names, and the first day of the week.' },
    { name: 'label', type: 'string', note: 'Only without a FormField. Read aloud, not shown.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Not available now.' },
  ],
  tokens: ['border.card', 'border.control', 'border.divider', 'border.focus', 'color.action', 'color.canvas', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.onAction', 'color.sunken', 'color.surface', 'color.tray', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.leaveSmall', 'motion.move', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.card', 'radius.control', 'radius.sheet', 'shadow.control', 'shadow.overlay', 'size.controlLg', 'size.controlMd', 'size.controlSm', 'size.iconLg', 'space.block', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.body', 'text.button', 'text.micro', 'text.strong'],
  usage: `<FormField label="Your stay">
  <DateRangePicker value={stay} onChange={setStay} names={['Arrive', 'Leave']} min={today} />
</FormField>`,
  examples: [
    { title: 'For a report', code: `<DateRangePicker
  label="Dates to show"
  value={dates}
  onChange={setDates}
  max={today}
  picks={usualRanges}
/>` },
  ],
  wrong: { code: `<DatePicker value={start} onChange={setStart} />
<DatePicker value={end} onChange={setEnd} />`, why: 'Two calendars that do not know about each other. People can leave before they arrive.', instead: `<FormField label="Your stay">
  <DateRangePicker value={stay} onChange={setStay} names={['Arrive', 'Leave']} />
</FormField>` },
  accessibility: ['Two text fields in a named group, then the calendar button. Typing always works.', 'The same keys as DatePicker. Enter picks the first day, then the last.', 'A day is read with its part in the range: Thursday 4 March, first day.', 'When both are chosen, the whole range is announced.'],
  motion: ['Months slide side by side in the direction of time. The shading follows the pointer with no delay.', 'A mark in the field slides to the half that the next day will fill.'],
  responsive: ['Two months side by side from 720 wide, one below that.', 'On phones it opens from the bottom with one month, larger days and a Done button.', 'The two halves stay on one line, with shorter dates when it is narrow.'],
  performance: ['No date library. Shares its month with DatePicker and Calendar.'],
  notesForAI: ['Say nights or days on the page, worked out from both dates. The component does not know which you count.', 'Do not search until both are chosen.', 'If a day inside the range is unavailable, the range stops before it. Say why in the hint.'],
};
