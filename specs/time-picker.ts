import type { Spec } from './types.ts';

export const timePicker: Spec = {
  name: 'TimePicker', status: 'built',
  purpose: 'Takes a time of day, typed or picked from a list.',
  useWhen: ['A time people set themselves: opening hours, a reminder, a start time.'],
  avoidWhen: [
    { when: 'Only certain times are free, such as appointments.', use: 'RadioGroup' },
    { when: 'It is a length of time, such as 45 minutes.', use: 'NumberField' },
    { when: 'It is a date.', use: 'DatePicker' },
  ],
  variants: [
    { name: 'default', use: 'A field to type in, and a list of times every 30 minutes.' },
    { name: 'typed only', use: 'With every set to 0, for exact times such as 07:42.' },
    { name: 'clock face', use: 'With dial. A clock face in place of the list, for a thumb. Typing still works.' },
  ],
  states: [
    { name: 'default', behaviour: 'Same edge and height as Input, with a chevron at the end.' },
    { name: 'open', behaviour: 'A list of times, starting at the chosen one, or the nearest to now.' },
    { name: 'typed', behaviour: 'Accepts 9, 930, 9.30, 9:30pm and 21:30, and tidies it when people leave the field.' },
    { name: 'not a time', behaviour: 'Keeps what was typed, takes the negative edge and gives null.' },
    { name: 'error', behaviour: 'Edge in the negative colour. Comes from FormField.' },
    { name: 'disabled', behaviour: 'Sunken fill, muted, cannot be opened.' },
    { name: 'clock, the hour', behaviour: 'The time in large figures, the hour chosen, and the face under it. 1 to 12 around the outside, 13 to 00 inside. The hand follows the finger.' },
    { name: 'clock, the minutes', behaviour: 'They come once the hour is chosen, and the hand swings round. Every fifth is written, and any one can be reached by dragging. Pressing the hour in the large figures goes back.' },
    { name: 'clock, not allowed', behaviour: 'Hours outside min and max are muted, and the hand does not stop on them.' },
    { name: 'clock, am and pm', behaviour: 'Where people expect them there is one ring, and two parts beside the figures.' },
  ],
  required: {
    loading: { page: 'Turn it off with disabled until its choices are here.' },
    empty: { state: 'default' },
    error: { state: 'error' },
  },
  keyboard: [{ keys: ['↓', '↑'], does: 'Opens the list, then moves through it.' }, { keys: ['0–9'], does: 'Types a time. The list moves to the nearest.' }, { keys: ['Enter'], does: 'Takes the time that was typed, or the line.' }, { keys: ['Esc'], does: 'Closes the list or the clock.' }, { keys: ['←', '→'], does: 'On the clock, one hour or minute. Page Up and Page Down go by five.' }],
  props: [
    { name: 'value', type: 'string | null', required: true, note: 'Always HH:MM in 24 hours. null when empty.' },
    { name: 'onChange', type: '(value: string | null) => void', required: true, note: 'null when cleared, not a time, or outside min and max.' },
    { name: 'every', type: 'number', default: '30', note: 'Minutes between the times in the list. 0 for no list. Any time can be typed.' },
    { name: 'min', type: 'string', note: 'Earliest allowed, HH:MM.' },
    { name: 'max', type: 'string', note: 'Latest allowed, HH:MM.' },
    { name: 'from', type: 'string', note: 'A start time. The list then says how long each is: 10:30, 1 hour.' },
    { name: 'dial', type: 'boolean', default: 'false', note: 'Opens a clock face in place of the list. A press goes to the nearest of every, or of 5 without it.' },
    { name: 'locale', type: 'string', default: "'en-GB'", note: 'Shows 24 hours, or am and pm where people expect it.' },
    { name: 'label', type: 'string', note: 'Only without a FormField. Read aloud, not shown.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Not available now.' },
  ],
  tokens: ['border.card', 'border.control', 'border.divider', 'border.focus', 'color.action', 'color.canvas', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.onAction', 'color.sunken', 'color.surface', 'color.tray', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.leaveSmall', 'motion.move', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.card', 'radius.control', 'radius.sheet', 'radius.tag', 'shadow.control', 'shadow.overlay', 'size.controlLg', 'size.controlMd', 'size.iconMd', 'size.row', 'space.block', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.body', 'text.button', 'text.caption', 'text.figureLg', 'text.small', 'text.strong'],
  usage: `<FormField label="Start">
  <TimePicker value={start} onChange={setStart} />
</FormField>`,
  examples: [
    { title: 'A start and an end', code: `<Stack gap="group" rowFrom="medium">
  <FormField label="Start">
    <TimePicker value={start} onChange={setStart} />
  </FormField>
  <FormField label="End">
    <TimePicker value={end} onChange={setEnd} min={start} from={start} />
  </FormField>
</Stack>` },
    { title: 'An alarm, on a clock face', code: `<FormField label="Wake me at">
  <TimePicker value={wake} onChange={setWake} dial />
</FormField>` },
  ],
  wrong: { code: `<Select label="Hour" value={hour} onChange={setHour} options={hours} />
<Select label="Minute" value={minute} onChange={setMinute} options={minutes} />`, why: 'Two lists, one of them with 60 lines, for something people can type in four keys.', instead: `<FormField label="Start">
  <TimePicker value={start} onChange={setStart} />
</FormField>` },
  accessibility: ['A combobox with a listbox, as Combobox. Typing always works.', 'Arrow keys move through the list. Enter chooses, Escape closes.', 'Times are read as times: half past nine or 9:30 pm, as the platform says them.', 'The clock face is a slider: arrows change the hour or the minute, Enter goes on, Escape closes.'],
  motion: ['The list unrolls from the field, already scrolled to the nearest time. One highlight travels between the times.', 'The hand of the clock takes the short way round. The hours shrink back and fade before the minutes come in. With reduced motion the hand goes there at once.'],
  responsive: ['On phones the list opens from the bottom, with rows at least 48 high.', 'As wide as its container, and never under 112.', 'The clock face is a panel under the field, and on a phone it comes from the bottom.'],
  performance: ['No time library. The list is drawn only while it is open.'],
  notesForAI: ['The list is right for a meeting or a booking, where people choose from a few. dial is for a phone, and for one time that can be anything: an alarm, a reminder. No spinning wheels.', 'Store HH:MM. If the time zone matters, say which in the hint.', 'For an end time pass from, so people see how long it is and cannot pick one before the start.'],
};
