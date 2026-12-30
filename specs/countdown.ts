import type { Spec } from './types.ts';

export const countdown: Spec = {
  name: 'Countdown', status: 'built',
  purpose: 'Says how long is left until something that really happens at a set time.',
  useWhen: ['A sale of tickets opens, an auction ends, or seats are held for ten minutes.'],
  avoidWhen: [
    { when: 'The day is enough.', use: 'Text' },
    { when: 'It is how much is done, not how long is left.', use: 'Progress' },
    { when: 'Several things happen over time.', use: 'Timeline' },
  ],
  variants: [
    { name: 'large', use: 'The default. Days, hours, minutes and seconds in large figures. One on a page.' },
    { name: 'line', use: 'With look line. Inside a sentence: Held for 9:42.' },
  ],
  states: [
    { name: 'days away', behaviour: 'Days and hours only. Seconds that far away are only noise.' },
    { name: 'the last day', behaviour: 'Hours, minutes and seconds. Each figure rolls as it changes.' },
    { name: 'the last minute', behaviour: 'In the caution colour, with no shaking and no flashing.' },
    { name: 'over', behaviour: 'Says what is true now: Tickets are on sale. It never starts again.' },
    { name: 'more time', behaviour: 'With onMore. In the last two minutes it offers more, for what is held for someone.' },
    { name: 'the clock is wrong', behaviour: 'With now. It counts from the time on your server, not on the device.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { state: 'over' },
    error: { state: 'the clock is wrong' },
  },
  keyboard: 'It takes no keys. Nothing in it can be pressed.',
  props: [
    { name: 'to', type: 'string', required: true, note: 'The moment, with its time zone: 2027-06-14T10:00:00+01:00.' },
    { name: 'label', type: 'string', required: true, note: 'What happens then: Tickets go on sale.' },
    { name: 'over', type: 'string', required: true, note: 'What to say once it has passed: Tickets are on sale.' },
    { name: 'look', type: "'large' | 'line'", default: "'large'", note: 'line for inside a sentence or a row.' },
    { name: 'now', type: 'string', note: 'The time on your server when the page was made.' },
    { name: 'onOver', type: '() => void', note: 'Called once, when it is over.' },
    { name: 'onMore', type: '() => void', note: 'Gives more time.' },
    { name: 'locale', type: 'string', default: "'en-GB'", note: 'How the date is written.' },
  ],
  tokens: ['border.divider', 'color.caution', 'color.ink', 'color.inkMuted', 'color.line', 'motion.effect', 'motion.move', 'motion.moveFast', 'space.group', 'space.inset', 'space.pair', 'space.related', 'text.caption', 'text.figure', 'text.figureLg', 'text.small', 'text.strong'],
  usage: `<Countdown
  to="2027-06-14T10:00:00+01:00"
  label="Tickets go on sale"
  over="Tickets are on sale"
/>`,
  examples: [{ title: 'Seats that are held', code: `<Countdown
  look="line"
  to={heldUntil}
  label="Your seats are held"
  over="Your seats have gone back on sale"
  onMore={holdLonger}
/>` }],
  wrong: { code: `<Countdown to={tenMinutesFromNow()} label="Offer ends soon!" over="Offer ends soon!" />`, why: 'It starts again for each visitor, so the deadline is made up. That is against UK consumer law.', instead: `<Countdown to="2027-06-14T10:00:00+01:00" label="Tickets go on sale" over="Tickets are on sale" />` },
  accessibility: ['The date and time are always there in words as well: Monday 14 June at 10:00.', 'It is read aloud when people reach it, and again at ten minutes, two minutes and the end. Never each second.', 'If time runs out on something people are filling in, they can always ask for more.'],
  motion: ['Only the digits that change roll, downwards.', 'When days turn to hours, the parts slide along and the seconds open.', 'At the end the figures fold into the new sentence.', 'With reduced motion the digits change at once.'],
  responsive: ['The large figures become smaller on a phone, and stay in one row.'],
  performance: ['One clock for all of them on a page. It rests when the page is out of sight, and is right again at once when it is back.'],
  notesForAI: ['The deadline must be real and the same for everyone.', 'Never use it to hurry someone who is paying.', 'Say what happens at the end, not only that it ends.', 'If it is more than a month away, write the date and leave this out.'],
};
