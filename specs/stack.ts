import type { Spec } from './types.ts';

export const stack: Spec = {
  name: 'Stack', status: 'built',
  purpose: 'Lays out children in a column or row and owns the space between them. The only way to add spacing in a screen.',
  useWhen: ['Placing two or more things next to or under each other.', 'Giving a screen its side padding, with inset="screen".'],
  avoidWhen: [
    { when: 'The group needs its own background.', use: 'Card' },
    { when: 'It is a repeated line with a title and a value.', use: 'ListRow' },
    { when: 'It is a label above a control.', use: 'FormField' },
  ],
  variants: [
    { name: 'column', use: 'The default. Children stack downwards.' },
    { name: 'row', use: 'Children sit side by side.' },
    { name: 'rowFrom', use: 'A column that becomes a row once there is width for it.' },
  ],
  states: [
    { name: 'default', behaviour: 'Invisible: no colour, border or shadow.' },
    { name: 'something arrives', behaviour: 'With rise. Each new one rises 8 and fades in, 40 milliseconds after the one before. After the sixth they come together. What was there from the start does not rise.' },
    { name: 'something leaves', behaviour: 'With rise. It fades, and the rest close up.' },
    { name: 'empty child', behaviour: 'A child that renders nothing leaves no gap. An empty element, such as a waiting live region, still takes one.' },
  ],
  required: {
    loading: { page: 'Put a Skeleton of the same shape in its place.' },
    empty: { state: 'empty child' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: 'It takes no keys. Tab follows the order of what is inside.',
  props: [
    { name: 'children', type: 'ReactNode', required: true, note: 'What to lay out.' },
    { name: 'gap', type: "'pair' | 'tight' | 'related' | 'group' | 'block' | 'section' | 'page'", required: true, note: 'How the children relate. Required, so it is always a decision. Numbers are a type error.' },
    { name: 'direction', type: "'column' | 'row'", default: "'column'", note: 'Which way children run.' },
    { name: 'rowFrom', type: "'medium' | 'wide'", note: 'Becomes a row from 600 or 960 wide, with children sharing the width equally. Replaces direction.' },
    { name: 'align', type: "'start' | 'center' | 'end' | 'stretch' | 'baseline'", default: "'stretch' in a column, 'center' in a row", note: 'Across the direction. With rowFrom, it applies once the children are in a row.' },
    { name: 'justify', type: "'start' | 'center' | 'end' | 'between'", default: "'start'", note: 'Along the direction.' },
    { name: 'wrap', type: 'boolean', default: 'false', note: 'Lets a row run onto more lines.' },
    { name: 'inset', type: "'none' | 'card' | 'screen'", default: "'none'", note: 'Padding inside the edges. screen pads the sides only.' },
    { name: 'grow', type: 'boolean', default: 'false', note: 'Takes the remaining space in its parent.' },
    { name: 'rise', type: 'boolean', default: 'false', note: 'What is added while the page is open rises into place. What was there from the start does not.' },
  ],
  tokens: ['space.block', 'space.group', 'space.inset', 'space.page', 'space.pair', 'space.related', 'space.section', 'space.tight'],
  usage: `<Stack gap="related" direction="row">
  <Button label="Save" onPress={save} />
  <Button label="Cancel" variant="secondary" onPress={close} />
</Stack>`,
  examples: [
    { title: 'A whole screen', code: `<Stack gap="section" inset="screen">
  <Text kind="title" level={1}>Account</Text>
  <Stack gap="group">
    <Card title="Profile" inset="none"><ProfileRows /></Card>
    <Card title="Billing" inset="none"><BillingRows /></Card>
  </Stack>
</Stack>` },
    { title: 'Side by side when there is room', code: `<Stack gap="block" rowFrom="medium">
  <FormField label="First name"><Input value={first} onChange={setFirst} /></FormField>
  <FormField label="Last name"><Input value={last} onChange={setLast} /></FormField>
</Stack>` },
    { title: 'Answers that rise into place', code: `<Stack gap="related" rise>
  {results.map((trip) => <TripCard key={trip.id} trip={trip} />)}
</Stack>` },
  ],
  wrong: { code: `<View style={{ gap: 10, paddingHorizontal: 18 }}>`, why: 'Numbers picked by eye. They match nothing else, and the next screen will pick different ones.', instead: `<Stack gap="related" inset="screen">
  <Text kind="strong">Two parcels left today</Text>
  <Text kind="caption" tone="muted">Next van at 14:00</Text>
</Stack>` },
  accessibility: ['Reading order is the order in code. Never reorder visually.', 'Adds no role. Use List when items are a list.'],
  motion: ['None without rise. Children animate themselves.', 'With rise, all of them are in within half a second, however many there are.', 'With reduced motion they only fade in, together.'],
  responsive: ['Use rowFrom instead of width checks.', 'Rows of buttons or tags should set wrap, so large text does not push them off screen.'],
  performance: ['One element per Stack. If a Stack has a single child and no inset, remove it.'],
  notesForAI: ['Choose gap by asking how the children relate: a title and its detail is pair, a label and control is tight, buttons are related, cards are group.', 'Spacing between groups must be larger than inside them. If every gap on a screen is the same, regroup.', 'Never use margin. The parent owns the space.', 'rise is for answers people asked for: a search, a filter, Show more. Never to bring in the sections of a page as people scroll.', 'With rise, give every child a key, or all of them rise each time.'],
};
