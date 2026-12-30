import type { Spec } from './types.ts';

export const radioGroup: Spec = {
  name: 'RadioGroup', status: 'built',
  purpose: 'Picks one answer from a few, with all of them in view.',
  useWhen: ['Two to about six answers that people should compare before choosing.'],
  avoidWhen: [
    { when: 'There are about seven or more.', use: 'Select' },
    { when: 'It switches what is shown, and nothing is saved.', use: 'SegmentedControl' },
    { when: 'More than one can be picked.', use: 'Checkbox' },
    { when: 'It is on or off.', use: 'Switch' },
  ],
  variants: [
    { name: 'plain', use: 'The default. A column of answers.' },
    { name: 'with details', use: 'A second line, and a value such as a price at the end.' },
    { name: 'rows', use: 'Edge to edge with dividers, inside a Card with inset="none".' },
    { name: 'cards', use: 'Each answer in its own card, for two to four that need comparing, such as plans.' },
  ],
  states: [
    { name: 'nothing chosen', behaviour: 'No dot. Right when the choice matters and no answer is the usual one.' },
    { name: 'chosen', behaviour: 'A filled dot in the action colour. The label does not change weight.' },
    { name: 'focus', behaviour: 'Focus ring around the circle on web.' },
    { name: 'chosen card', behaviour: 'With cards, the edge takes the action colour and doubles. The card does not fill or grow.' },
    { name: 'error', behaviour: 'Message under the group. The circles take the negative edge.' },
    { name: 'disabled option', behaviour: 'Muted. Its detail says why.' },
  ],
  required: {
    loading: { page: 'Turn it off with disabled until its choices are here.' },
    empty: { state: 'nothing chosen' },
    error: { state: 'error' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the chosen answer, or the first one.' }, { keys: ['↑', '↓'], does: 'Moves to another answer and chooses it.' }, { keys: ['Space'], does: 'Chooses the answer, when none is chosen.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'The question. Shown above the group.' },
    { name: 'value', type: 'string | null', required: true, note: 'The chosen answer. null when nothing is chosen.' },
    { name: 'onChange', type: '(value: string) => void', required: true, note: 'Gets the answer’s value.' },
    { name: 'options', type: '{ value: string; label: string; detail?: string; aside?: string; disabled?: boolean }[]', required: true, note: 'aside sits at the end, such as a price.' },
    { name: 'hint', type: 'string', note: 'What people need to know before choosing.' },
    { name: 'error', type: 'string', note: 'What to choose and why.' },
    { name: 'look', type: "'plain' | 'rows' | 'cards'", default: "'plain'", note: 'rows fills a Card, edge to edge. cards gives each answer an edge and more room.' },
    { name: 'hideLabel', type: 'boolean', default: 'false', note: 'Only when a Card title already asks the question. Still read aloud.' },
  ],
  tokens: ['border.control', 'border.divider', 'border.focus', 'color.action', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.sunken', 'color.surface', 'radius.card', 'size.iconMd', 'size.row', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.body', 'text.caption', 'text.strong', 'motion.effectFast', 'motion.moveFast', 'motion.touch'],
  usage: `<RadioGroup
  label="Delivery"
  value={delivery}
  onChange={setDelivery}
  options={[
    { value: 'standard', label: 'Standard', detail: 'Arrives Thursday', aside: 'Free' },
    { value: 'next', label: 'Next day', detail: 'Order by 18:00', aside: '£4.50' },
  ]}
/>`,
  examples: [
    { title: 'Filling a card', code: `<Card title="Delivery" inset="none">
  <RadioGroup
    label="Delivery"
    hideLabel
    look="rows"
    value={delivery}
    onChange={setDelivery}
    options={deliveries}
  />
</Card>` },
    { title: 'Comparing plans', code: `<RadioGroup
  label="Plan"
  look="cards"
  value={plan}
  onChange={setPlan}
  options={[
    {
      value: 'solo',
      label: 'Solo',
      detail: 'One person, three projects',
      aside: '£8 a month',
    },
    {
      value: 'team',
      label: 'Team',
      detail: 'Up to ten people, no limit on projects',
      aside: '£24 a month',
    },
  ]}
/>` },
  ],
  wrong: { code: `<Stack gap="group" rowFrom="medium">
  <Card title="Standard" onPress={pickStandard}>Free</Card>
  <Card title="Next day" onPress={pickNext}>£4.50</Card>
</Stack>`, why: 'Cards acting as choices. Nothing shows which is picked, and a screen reader hears two unrelated buttons.', instead: `<RadioGroup label="Delivery" value={delivery} onChange={setDelivery} options={deliveries} />` },
  accessibility: ['A radio group with a name. The hint and error are tied to it.', 'Tab reaches the group once. Arrow keys move and choose inside it.', 'Each whole line is the target, aside included.'],
  motion: ['The dot springs into place.', 'With cards, one edge travels from the old answer to the new one.'],
  responsive: ['Always a column. Side by side answers are easy to misread.', 'With very large text, or in a very narrow space, aside goes under the label.'],
  performance: ['On web these are real radio buttons.'],
  notesForAI: ['It has its own label, hint and error. Do not put it in a FormField.', 'Start with an answer chosen only when most people want it and it costs nothing extra.', 'Put the most common answer first, or keep a natural order such as small to large.', 'Use cards for a choice worth stopping for, such as a plan. For small choices plain is quicker to read.', 'Never mark one as Most popular unless it is true and you can show it.'],
};
