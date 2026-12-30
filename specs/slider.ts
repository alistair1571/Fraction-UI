import type { Spec } from './types.ts';

export const slider: Spec = {
  name: 'Slider', status: 'built',
  purpose: 'Sets one amount, or a lowest and highest, by dragging, where roughly right is right.',
  useWhen: ['People try a value and watch what it changes: brightness, monthly saving, years ahead.', 'A range to filter by, such as price.'],
  avoidWhen: [
    { when: 'The exact number matters.', use: 'Input' },
    { when: 'It is a small count.', use: 'NumberField' },
    { when: 'There are fewer than about six stops with names.', use: 'SegmentedControl' },
    { when: 'It only shows how far something has got.', use: 'Progress' },
  ],
  variants: [
    { name: 'one', use: 'The default. The line fills from the start to the handle.' },
    { name: 'range', use: 'With two numbers in value. The line fills between two handles.' },
    { name: 'spread', use: 'With spread. Small columns on the line show how many there are at each amount, so people choose a range that has something in it.' },
    { name: 'ruler', use: 'With look ruler. The mark stays in the middle and the scale moves under it, for a range with more steps than the screen has room for.' },
    { name: 'lens', use: 'With spread and lens. The columns near the handle grow while it is held, where there are too many to make out.' },
    { name: 'whole', use: 'With two numbers and whole. The part between the handles can be picked up and moved, and keeps its length.' },
  ],
  states: [
    { name: 'default', behaviour: 'The label on the left, the amount on the right, a 4 line with a round handle below.' },
    { name: 'dragging', behaviour: 'The handle grows a little and the amount above changes. No bubble follows the finger.' },
    { name: 'focus', behaviour: 'Focus ring around the handle.' },
    { name: 'handles together', behaviour: 'In a range they can meet but not cross.' },
    { name: 'disabled', behaviour: 'Muted. The amount stays readable.' },
    { name: 'nothing in range', behaviour: 'With spread, the hint says so. The handles stay where they are.' },
    { name: 'pulled past the end', behaviour: 'The line gets longer and thinner after the finger, less and less, up to 16. The amount stays where it was. Let go, it springs back.' },
    { name: 'an arrow key at the end', behaviour: 'The line gives by 4 and comes back.' },
    { name: 'ruler, let go', behaviour: 'It runs on from the speed of the finger, slows down and stops on a step. A press on a mark brings it to the middle.' },
    { name: 'ruler across 0', behaviour: 'A dot stays at 0, and a double press goes back to it.' },
    { name: 'lens, held', behaviour: 'The columns near the handle get up to four times as wide, and those further off make room. The ends stay where they are. The same with focus from the keyboard.' },
    { name: 'whole, moving', behaviour: 'Both ends move together, and stop together at an end of the line. A press outside slides the frame there.' },
  ],
  required: {
    loading: { page: 'Turn it off with disabled until its choices are here.' },
    empty: { state: 'nothing in range' },
    error: { never: 'Every place on it is allowed.' },
  },
  keyboard: [{ keys: ['←', '→', '↑', '↓'], does: 'One step.' }, { keys: ['Page Up', 'Page Down'], does: 'Ten steps.' }, { keys: ['Home', 'End'], does: 'The lowest or the highest.' }, { keys: ['Tab'], does: 'In a range, moves to the other handle. With whole there are three: the start, the whole and the end.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'What is being set. Shown.' },
    { name: 'value', type: 'number | [number, number]', required: true, note: 'Two numbers make it a range.' },
    { name: 'onChange', type: '(value: number | [number, number]) => void', required: true, note: 'Called all the way through a drag.' },
    { name: 'onEnd', type: '(value: number | [number, number]) => void', note: 'Called when people let go. The moment to save or fetch.' },
    { name: 'min', type: 'number', default: '0', note: 'The left end.' },
    { name: 'max', type: 'number', default: '100', note: 'The right end.' },
    { name: 'step', type: 'number', default: '1', note: 'Round enough to land on: 50, not 1, for £0 to £5,000.' },
    { name: 'show', type: '(value: number) => string', note: 'Writes the amount for reading: £250 a month.' },
    { name: 'spread', type: 'number[]', note: 'How many there are in each equal step from min to max. About 20 to 40.' },
    { name: 'hint', type: 'string', note: 'What moving it changes.' },
    { name: 'look', type: "'line' | 'ruler'", default: "'line'", note: 'ruler keeps the mark in the middle and moves the scale under it. For one number.' },
    { name: 'lens', type: 'boolean', default: 'false', note: 'With spread. The columns and amounts near the handle grow while it is held.' },
    { name: 'whole', type: 'boolean', default: 'false', note: 'With two numbers. The part between the handles can be dragged.' },
    { name: 'disabled', type: 'boolean', default: 'false', note: 'Not available now.' },
  ],
  tokens: ['border.control', 'border.focus', 'color.action', 'color.controlLine', 'color.data1', 'color.dataRest', 'color.focus', 'color.ink', 'color.inkMuted', 'color.onAction', 'color.sunken', 'color.surface', 'motion.effectFast', 'motion.move', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.tag', 'shadow.control', 'size.controlLg', 'size.controlMd', 'size.controlSm', 'size.iconLg', 'size.iconMd', 'size.row', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.caption', 'text.figureLg', 'text.strong'],
  usage: `<Slider
  label="Save each month"
  value={monthly}
  onChange={setMonthly}
  max={2000}
  step={50}
  show={pounds}
/>`,
  examples: [
    { title: 'A range', code: `<Slider
  label="Price"
  value={price}
  onChange={setPrice}
  onEnd={search}
  max={500}
  step={10}
  show={pounds}
/>` },
    { title: 'How many there are at each price', code: `<Slider
  label="Price"
  value={between}
  onChange={setBetween}
  min={100000}
  max={800000}
  step={25000}
  show={pounds}
  spread={homesByPrice}
  hint={\`\${found} homes\`}
/>` },
    { title: 'A weight, along a ruler', code: `<Slider
  label="Weight"
  look="ruler"
  value={weight}
  onChange={setWeight}
  min={40}
  max={140}
  step={0.5}
  show={kilos}
/>` },
    { title: 'Many columns, with a lens', code: `<Slider
  label="Price"
  value={wide}
  onChange={setWide}
  min={100000}
  max={900000}
  step={10000}
  show={pounds}
  spread={everyHome}
  lens
/>` },
    { title: 'A period over a chart, moved as one', code: `<Slider
  label="Period"
  value={weeks}
  onChange={setWeeks}
  onEnd={load}
  max={52}
  show={weekName}
  spread={visitsByWeek}
  whole
/>` },
  ],
  wrong: { code: `<Slider label="Year of birth" value={year} onChange={setYear} min={1920} max={2026} />`, why: 'A precise answer that people already know. They have to creep up on it instead of typing four digits.', instead: `<FormField label="Date of birth">
  <DatePicker value={born} onChange={setBorn} calendar={false} />
</FormField>` },
  accessibility: ['Each handle is a slider with a name: Price, lowest and Price, highest.', 'Arrow keys move by one step, Page Up and Page Down by ten, Home and End to the ends.', 'The amount is read as show writes it, not as a bare number.', 'The area to press is 44 high. Pressing the line moves the nearest handle there.', 'With whole there are three stops: the start, the whole and the end.'],
  motion: ['The handle follows the finger with no delay, and grows while it is held. A press on the line slides it there.', 'The amount rolls to its new value when it is let go or moved by keys.', 'Each column changes colour as the handle passes it. When other filters change the figures, the columns grow or shrink to match.', 'Pulled past its end the line stretches and springs back. In a range, the handle that is met gives a little.', 'The ruler is tied to the finger. Only the last part, after it is let go, moves by itself. On a phone each tenth mark gives a small tap in the hand.', 'The lens opens and closes in a third of a second. In between it is tied to the finger.', 'With reduced motion the line does not stretch, the ruler stops where it is let go, and there is no lens.'],
  responsive: ['As wide as its container. At least 160.', 'On a phone, a mostly vertical movement scrolls the page and does not change the amount.'],
  performance: ['Use onEnd for anything slow. onChange can come 60 times a second.'],
  notesForAI: ['It has its own label and hint. Do not put it in a FormField.', 'Always pass show when the number has a unit.', 'If people may need the exact amount, put an Input beside it with the same value.', 'For spread, use the real counts from the search. Leave it out if there are none.', 'The columns are for the eye. Put the count in hint, as that is what gets read out.', 'look ruler is for one amount: a weight, a height, an angle. Not for a range, and not with spread. Set value to something likely first, and say the ends in hint if they matter.', 'lens is for more than about 40 columns. It helps people see, not aim. step should be no finer than one column.', 'whole is for a period over a chart: the same length, somewhere else. For a price the two ends are separate questions, so leave it off. For dates with names, such as Last month, offer those first with a SegmentedControl.'],
};
