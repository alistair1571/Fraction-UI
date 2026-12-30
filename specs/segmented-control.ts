import type { Spec } from './types.ts';

export const segmentedControl: Spec = {
  name: 'SegmentedControl', status: 'built', also: ['useAppearance'],
  purpose: 'Switches between two to four ways of looking at the same thing.',
  useWhen: ['A time range on a chart: week, month, year.', 'Units, or list and map.'],
  avoidWhen: [
    { when: 'Each part is a different place with its own content.', use: 'Tabs' },
    { when: 'It is an answer in a form.', use: 'RadioGroup' },
    { when: 'There are more than four, or the words are long.', use: 'Select' },
    { when: 'Several can be on together.', use: 'ChipGroup' },
  ],
  variants: [
    { name: 'default', use: 'As wide as its words.' },
    { name: 'full width', use: 'Equal parts across its container. Usual on a phone.' },
    { name: 'appearance', use: 'Auto, light and dark, with useAppearance. It sets the colours of the whole product and remembers them.' },
  ],
  states: [
    { name: 'default', behaviour: 'Words on a track the colour of the page, with a faint edge.' },
    { name: 'selected', behaviour: 'A surface tile behind the word, which turns from muted to ink.' },
    { name: 'hover', behaviour: 'Web only. The word turns to ink.' },
    { name: 'focus', behaviour: 'Focus ring around the selected part on web.' },
    { name: 'only the chosen word', behaviour: 'With labels chosen, its part is wide enough for the icon and the word, and the others are an icon each. Pointing at one names it in a Tooltip. The whole control keeps one width.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'One of a few is always chosen.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the selected part.' }, { keys: ['←', '→'], does: 'Selects the part before or after.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'What it changes. Read aloud, not shown.' },
    { name: 'value', type: 'string', required: true, note: 'One part is always selected.' },
    { name: 'onChange', type: '(value: string) => void', required: true, note: 'Gets the part’s value.' },
    { name: 'options', type: '{ value: string; label: string; icon?: IconName }[]', required: true, note: 'Two to four. One or two words each. All of them have an icon, or none.' },
    { name: 'size', type: "'sm' | 'md'", default: "'md'", note: 'sm inside a card header.' },
    { name: 'fullWidth', type: 'boolean', default: 'false', note: 'Fills its container in equal parts.' },
    { name: 'labels', type: "'all' | 'chosen'", default: "'all'", note: 'chosen shows the word only on the one that is selected. Needs icons.' },
  ],
  tokens: ['border.card', 'border.focus', 'color.canvas', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.lineSoft', 'color.surface', 'motion.effectFast', 'motion.moveFast', 'radius.control', 'shadow.control', 'size.controlMd', 'size.controlSm', 'size.iconMd', 'space.group', 'space.pair', 'space.related', 'space.tight', 'text.button'],
  usage: `<SegmentedControl
  label="Time range"
  value={range}
  onChange={setRange}
  options={[
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
    { value: 'year', label: 'Year' },
  ]}
/>`,
  examples: [
    { title: 'In a card header', code: `<Card
  title="Usage"
  action={
    <SegmentedControl
      label="Units"
      size="sm"
      value={unit}
      onChange={setUnit}
      options={units}
    />
  }
>
  <UsageChart unit={unit} />
</Card>` },
    { title: 'Light and dark', code: `const [appearance, setAppearance] = useAppearance();
<SegmentedControl
  label="Appearance"
  value={appearance}
  onChange={setAppearance}
  options={[
    { value: 'auto', label: 'Auto' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ]}
/>` },
    { title: 'Where the words do not fit', code: `<SegmentedControl
  label="View"
  labels="chosen"
  value={view}
  onChange={setView}
  options={[
    { value: 'list', label: 'List', icon: 'list' },
    { value: 'board', label: 'Board', icon: 'table' },
    { value: 'photos', label: 'Photos', icon: 'picture' },
  ]}
/>` },
  ],
  wrong: { code: `<SegmentedControl label="Plan" value={plan} onChange={setPlan} options={plans} />`, why: 'A decision with a price, squeezed into one word each. It needs room to compare.', instead: `<SegmentedControl label="Show prices" value={period} onChange={setPeriod} options={periods} />` },
  accessibility: ['A radio group with a name, because one part is always chosen.', 'Tab reaches it once. Arrow keys move between parts.', 'The selected part has a tile as well as a darker word.'],
  motion: ['The tile slides to the new choice. With reduced motion it appears in place.', 'With useAppearance, the new colours spread over the page from the control in a circle. With reduced motion, and in an app, they fade.', 'With labels chosen, one part narrows as the other widens. The word is uncovered by the edge and does not fade.'],
  responsive: ['Never wraps or scrolls. If the words do not fit on a narrow phone, use Select.'],
  performance: ['Keep the view people are leaving until the next one is ready, so the page does not jump.'],
  notesForAI: ['Short words of similar length. An icon alone only with labels chosen, where the words do not fit.', 'Changing it must not lose what someone has typed.', 'Card allows one action beside its title. A SegmentedControl counts as that one.', 'useAppearance keeps the choice on this device and in every tab. Do not store it yourself. setup.md has the line for the head of the page that stops a flash of the wrong colours, and the store an app needs.', 'Light and dark go in settings, as the control in a ListRow, and not in the top bar. Always offer Auto, and start there. Use the words, not a sun and a moon.', 'labels chosen is for a place such as a card header on a phone. All the words at once is always clearer. Use icons that people already know, and if you have to explain one, use the words.'],
};
