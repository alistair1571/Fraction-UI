import type { Spec } from './types.ts';

export const datePicker: Spec = {
  name: 'DatePicker', status: 'built',
  purpose: 'Takes one date, typed or picked from a calendar.',
  useWhen: ['A date near today, where the weekday matters: a delivery, a booking.', 'A date people know by heart, which they type: a birthday.'],
  avoidWhen: [
    { when: 'There are only a few possible days.', use: 'RadioGroup' },
    { when: 'It is a range such as last month.', use: 'SegmentedControl' },
    { when: 'It is a time without a date.', use: 'Input' },
  ],
  variants: [
    { name: 'default', use: 'A field to type in, and a button that opens the calendar.' },
    { name: 'typed only', use: 'With calendar off, for birthdays and other dates years away.' },
    { name: 'reels', use: 'With reels. Three reels for day, month and year on a phone, for a date that is years away. Typing still works.' },
  ],
  states: [
    { name: 'default', behaviour: 'Same edge and height as Input, with a calendar button at the end.' },
    { name: 'open', behaviour: 'One month under the field. Today has a dot, the chosen day is filled.' },
    { name: 'typed', behaviour: 'Accepts 4 3 26, 4/3/2026 and 4 March, and tidies it when people leave the field.' },
    { name: 'focus', behaviour: 'Focus ring, as on Input.' },
    { name: 'error', behaviour: 'Edge in the negative colour. Comes from FormField, or when people leave text that is not an allowed date.' },
    { name: 'unavailable day', behaviour: 'Muted and struck through. Cannot be chosen, and is announced as unavailable.' },
    { name: 'disabled', behaviour: 'Sunken fill, muted, cannot be opened.' },
    { name: 'reels, turning', behaviour: 'What is in the band is the date. A reel runs on from the speed of the finger and stops on a line. Pressing a line brings it to the band.' },
    { name: 'reels, a shorter month', behaviour: 'The days that do not exist go. If 31 was chosen it turns back to the last day there is. A date outside min and max turns back to the nearest one allowed.' },
    { name: 'reels, empty', behaviour: 'They open at max, or about 30 years ago for a birthday. Nothing is set until something is turned, or Done is pressed.' },
  ],
  required: {
    loading: { page: 'Turn it off with disabled until its choices are here.' },
    empty: { state: 'default' },
    error: { state: 'error' },
  },
  keyboard: [
    { keys: ['↓'], does: 'Opens the calendar from the field.' }, { keys: ['←', '→'], does: 'Moves by a day.' }, { keys: ['↑', '↓'], does: 'Moves by a week.' }, { keys: ['Home', 'End'], does: 'Moves to the start or end of the week.' },
    { keys: ['Page Up', 'Page Down'], does: 'Moves by a month. With Shift, by a year.' }, { keys: ['Enter'], does: 'Chooses the day.' }, { keys: ['Esc'], does: 'Closes the calendar and changes nothing.' }, { keys: ['↑', '↓'], does: 'On a reel, one line. Left and right go to the next reel.' },
  ],
  props: [
    { name: 'value', type: 'string | null', required: true, note: 'Always YYYY-MM-DD, with no time or time zone. null when empty.' },
    { name: 'onChange', type: '(value: string | null) => void', required: true, note: 'null when cleared, not yet a real date, or a day that is not allowed.' },
    { name: 'min', type: 'string', note: 'First day allowed, YYYY-MM-DD.' },
    { name: 'max', type: 'string', note: 'Last day allowed, YYYY-MM-DD.' },
    { name: 'unavailable', type: '(day: string) => boolean', note: 'Days that cannot be chosen, such as Sundays.' },
    { name: 'calendar', type: 'boolean', default: 'true', note: 'Off for dates years away.' },
    { name: 'reels', type: 'boolean', default: 'false', note: 'On a phone, opens reels in place of the calendar. On a wide screen there is only the field.' },
    { name: 'locale', type: 'string', default: "'en-GB'", note: 'Order of day and month, names, and the first day of the week.' },
    { name: 'label', type: 'string', note: 'Only without a FormField. Read aloud, not shown.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Not available now.' },
  ],
  tokens: ['border.card', 'border.control', 'border.focus', 'color.action', 'color.canvas', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.onAction', 'color.sunken', 'color.surface', 'color.tray', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.leaveSmall', 'motion.move', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.card', 'radius.control', 'radius.sheet', 'shadow.control', 'shadow.overlay', 'size.controlLg', 'size.controlMd', 'size.controlSm', 'size.iconLg', 'space.block', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.body', 'text.button', 'text.micro', 'text.strong'],
  usage: `<FormField label="Delivery date" hint="We do not deliver on Sundays">
  <DatePicker value={date} onChange={setDate} min={today} unavailable={isSunday} />
</FormField>`,
  examples: [
    { title: 'A birthday, typed', code: `<FormField label="Date of birth" hint="For example, 4 March 1988">
  <DatePicker value={born} onChange={setBorn} max={today} calendar={false} />
</FormField>` },
    { title: 'A birthday, on reels', code: `<FormField label="Date of birth">
  <DatePicker value={born} onChange={setBorn} max={today} reels />
</FormField>` },
  ],
  wrong: { code: `<Input placeholder="DD/MM/YYYY" value={date} onChange={setDate} />`, why: 'People must match a format, and 04/03 means two different days in two countries.', instead: `<FormField label="Delivery date">
  <DatePicker value={date} onChange={setDate} />
</FormField>` },
  accessibility: ['Typing always works, so the calendar is never the only way.', 'The calendar is a grid. Down opens it from the field. Arrow keys move by day and week, Page Up and Page Down by month, Escape closes.', 'Each day is read in full: Thursday 4 March 2026, unavailable.', 'Focus returns to the field when the calendar closes.', 'Each reel is named, and read with what is in the band. Up and down turn it, Page Up and Page Down by five, left and right go to the next.'],
  motion: ['The calendar unrolls down from the field. Months slide side by side in the direction of time, and the fill travels to the chosen day before it closes.', 'The finger turns the reels, and each stops by itself. Lines further from the band are smaller and paler. On a phone each line that passes gives a small tap in the hand.'],
  responsive: ['On phones the calendar opens from the bottom of the screen, with days at least 44 high. In an app it always does, tablets included.', 'On wide web screens it opens upwards when there is no room below.', 'Reels are only for a phone. On a wide screen the field stands alone.'],
  performance: ['No date library. It uses the platform’s own date and language support.', 'The calendar is drawn only while it is open.'],
  notesForAI: ['Store and pass YYYY-MM-DD. Never make a Date from it in local time, or it can move by a day.', 'Set min or max whenever the past or future makes no sense, and say the limit in the hint. A typed date outside it gives null.', 'Turn calendar off for birthdays. Nobody wants to press back 400 times.', 'reels is for a birthday or a date years away. In the next few weeks use the calendar, because people need to see the day of the week. Do not use it with calendar off, which means typing only.'],
};
