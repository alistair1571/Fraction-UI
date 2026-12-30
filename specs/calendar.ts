import type { Spec } from './types.ts';

export const calendar: Spec = {
  name: 'Calendar', status: 'built',
  purpose: 'Shows a month to pick a day from, always open on the page.',
  useWhen: ['Picking the day is the main thing on the screen: booking a visit.', 'People need to see which days are free before they choose.'],
  avoidWhen: [
    { when: 'It is one field among others in a form.', use: 'DatePicker' },
    { when: 'It takes a start and an end.', use: 'DateRangePicker' },
    { when: 'There are only a few possible days.', use: 'RadioGroup' },
  ],
  variants: [
    { name: 'plain', use: 'The default. The same month that DatePicker opens.' },
    { name: 'with notes', use: 'A few letters under each day, such as a price or 3 left.' },
  ],
  states: [
    { name: 'today', behaviour: 'A dot under the number.' },
    { name: 'chosen', behaviour: 'Filled in the action colour.' },
    { name: 'unavailable', behaviour: 'Muted and struck through. Announced as unavailable.' },
    { name: 'loading', behaviour: 'With busy, the days stay in place and are muted until it is known which are free.' },
    { name: 'none free', behaviour: 'Says so under the month, with the next free day to press when nextFree is given.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { state: 'none free' },
    error: { page: 'Put an Alert with Try again in its place.' },
  },
  keyboard: [{ keys: ['←', '→'], does: 'Moves by a day.' }, { keys: ['↑', '↓'], does: 'Moves by a week.' }, { keys: ['Home', 'End'], does: 'Moves to the start or end of the week.' }, { keys: ['Page Up', 'Page Down'], does: 'Moves by a month. With Shift, by a year.' }, { keys: ['Enter'], does: 'Chooses the day.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'What the day is for. Read aloud, not shown.' },
    { name: 'value', type: 'string | null', required: true, note: 'Always YYYY-MM-DD, with no time or time zone.' },
    { name: 'onChange', type: '(value: string) => void', required: true, note: 'Gets the day that was pressed.' },
    { name: 'min', type: 'string', note: 'First day allowed, YYYY-MM-DD.' },
    { name: 'max', type: 'string', note: 'Last day allowed, YYYY-MM-DD.' },
    { name: 'unavailable', type: '(day: string) => boolean', note: 'Days that cannot be chosen.' },
    { name: 'note', type: '(day: string) => string | undefined', note: 'A few letters under a day. Read aloud with it.' },
    { name: 'onMonth', type: '(month: string) => void', note: 'The month on show changed, YYYY-MM. Fetch its free days here.' },
    { name: 'busy', type: 'boolean', default: 'false', note: 'Free days are on their way.' },
    { name: 'nextFree', type: 'string', note: 'The next day that can be chosen, when this month has none.' },
    { name: 'locale', type: 'string', default: "'en-GB'", note: 'Names, and the first day of the week.' },
  ],
  tokens: ['border.control', 'border.focus', 'color.action', 'color.focus', 'color.ink', 'color.inkMuted', 'color.onAction', 'color.sunken', 'radius.button', 'size.controlSm', 'size.iconLg', 'space.block', 'space.group', 'space.pair', 'space.related', 'space.tight', 'text.button', 'text.caption', 'text.micro', 'text.strong', 'motion.effect', 'motion.effectFast', 'motion.enterSmall', 'motion.move', 'motion.moveFast', 'motion.touch'],
  usage: `<Calendar label="Day of the visit" value={day} onChange={setDay} min={today} unavailable={isTaken} />`,
  examples: [
    { title: 'Free days from a server', code: `<Card title="Choose a day">
  <Calendar
    label="Day of the visit"
    value={day}
    onChange={setDay}
    onMonth={loadMonth}
    busy={loading}
    unavailable={isTaken}
    nextFree={nextFree}
  />
</Card>` },
  ],
  wrong: { code: `<Calendar label="Events" value={null} onChange={openEvent} note={eventTitle} />`, why: 'It is being used to show a diary. Titles do not fit under a day, and days with two events lose one.', instead: `<List label="This week">
  <ListRow title="Site visit" detail="Thursday 4 March, 10:00" href="/events/12" />
</List>` },
  accessibility: ['The same grid and keys as DatePicker: arrows by day and week, Page Up and Page Down by month.', 'One Tab stop for the days. The two month buttons come before it.', 'Changing month announces the new one.', 'A day is read with its note: Thursday 4 March 2026, 3 left.'],
  motion: ['The next month pushes the last one out, side by side, in the direction of time. Neither fades.', 'The fill travels from the old day to the new one.', 'With reduced motion the new month fades in.'],
  responsive: ['Seven equal columns that fill the width, up to 400. Days are at least 44 high on a phone.', 'Always six weeks high, so nothing below it moves when the month changes.'],
  performance: ['No date library. DatePicker and this share one month.'],
  notesForAI: ['Show the times for the chosen day beside or below it, not in a popup.', 'Never leave people pressing Next to find a free day. Give nextFree.', 'Keep a note to about five letters. Never put a status in it that only colour explains.'],
};
