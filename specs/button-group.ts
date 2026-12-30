import type { Spec } from './types.ts';

export const buttonGroup: Spec = {
  name: 'ButtonGroup', status: 'built',
  purpose: 'Joins two to four buttons that work on the same thing.',
  useWhen: ['Pairs that belong together: earlier and later, zoom out and zoom in.', 'A toolbar, to show which tools belong together.'],
  avoidWhen: [
    { when: 'One of them stays chosen.', use: 'SegmentedControl' },
    { when: 'They are answers to a question, such as Cancel and Save.', use: 'Stack' },
    { when: 'There is a main action with variations.', use: 'SplitButton' },
    { when: 'There are more than four.', use: 'Menu' },
  ],
  variants: [
    { name: 'icons', use: 'IconButtons for familiar actions.' },
    { name: 'words', use: 'Secondary Buttons.' },
  ],
  states: [
    { name: 'default', behaviour: 'One sunken shape, with a hairline between the parts.' },
    { name: 'hover', behaviour: 'Only the part under the pointer darkens.' },
    { name: 'focus', behaviour: 'The ring goes round one part and sits above its neighbours.' },
    { name: 'disabled', behaviour: 'Set on one part. The shape keeps its size.' },
  ],
  required: {
    loading: { page: 'The Button that was pressed shows it.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { page: 'Say what went wrong beside it. It only goes back to how it was.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to each button in turn.' }, { keys: ['Enter', 'Space'], does: 'Presses the button.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'What they work on together. Read aloud, not shown.' },
    { name: 'children', type: 'ReactNode', required: true, note: 'Two to four Buttons or IconButtons. Their variant is always secondary here.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", note: 'Set here, for all of them.' },
  ],
  tokens: ['border.divider', 'color.ink', 'color.soft', 'radius.button', 'radius.buttonLg', 'size.controlLg', 'space.pair'],
  usage: `<ButtonGroup label="Zoom">
  <IconButton icon="remove" label="Zoom out" onPress={zoomOut} />
  <IconButton icon="add" label="Zoom in" onPress={zoomIn} />
</ButtonGroup>`,
  examples: [
    { title: 'Moving through weeks', code: `<ButtonGroup label="Week">
  <IconButton icon="previous" label="Earlier week" onPress={earlier} />
  <Button label="This week" onPress={thisWeek} />
  <IconButton icon="forward" label="Later week" onPress={later} />
</ButtonGroup>` },
  ],
  wrong: { code: `<ButtonGroup label="Order">
  <Button label="Cancel" />
  <Button label="Save" />
</ButtonGroup>`, why: 'Two opposite answers look like one control, and neither stands out.', instead: `<Stack gap="related" direction="row">
  <Button label="Save" onPress={save} />
  <Button label="Cancel" variant="secondary" onPress={cancel} />
</Stack>` },
  accessibility: ['Read as a named group, then each button.', 'Tab stops at every button, as if they were apart.'],
  motion: ['None of its own.'],
  responsive: ['Never wraps. On a phone each part is at least 44 high.'],
  performance: ['Only a wrapper. No cost worth measuring.'],
  notesForAI: ['Test it by asking whether one stays on. If it does, it is a SegmentedControl.', 'Use icons in all of them or words in all of them. One word between two arrows is the exception.', 'Buttons that merely sit near each other go in a Stack.'],
};
