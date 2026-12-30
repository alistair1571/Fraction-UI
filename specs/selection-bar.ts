import type { Spec } from './types.ts';

export const selectionBar: Spec = {
  name: 'SelectionBar', status: 'built',
  purpose: 'Rises when things are chosen, says how many, and holds what can be done to them.',
  useWhen: ['People choose several photographs, rows or cards and then act on all of them at once.'],
  avoidWhen: [
    { when: 'They are rows of a table. It has this bar already, with actions.', use: 'Table' },
    { when: 'It acts on one thing.', use: 'Menu' },
    { when: 'It filters what is shown.', use: 'FilterToolbar' },
    { when: 'The buttons are there all the time.', use: 'ButtonGroup' },
  ],
  variants: [
    { name: 'page', use: 'The default. It floats at the foot of the window, for a list as long as the page.' },
    { name: 'container', use: 'With within. It stays at the foot of the part it belongs to, for a grid in a card or a panel.' },
  ],
  states: [
    { name: 'nothing chosen', behaviour: 'Not there.' },
    { name: 'some chosen', behaviour: 'The number, up to three actions, and a cross that clears the choice.' },
    { name: 'choosing more', behaviour: 'Only the number changes. The buttons stay under the pointer.' },
    { name: 'all chosen', behaviour: 'With total and onAll it offers All 48, and then says All 48 chosen.' },
    { name: 'working', behaviour: 'The action that was pressed shows it, and the others wait.' },
    { name: 'done', behaviour: 'The bar leaves when the choice is empty. A Toast says what happened and offers Undo.' },
  ],
  required: {
    loading: { state: 'working' },
    empty: { state: 'nothing chosen' },
    error: { page: 'Say what failed in an Alert above the list. DataTable does this by itself.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Goes to the bar, straight after the list.' }, { keys: ['←', '→'], does: 'Moves between its buttons.' }, { keys: ['Esc'], does: 'Lets go of everything, and goes back to the last one chosen.' }],
  props: [
    { name: 'count', type: 'number', required: true, note: 'How many are chosen. 0 hides it.' },
    { name: 'actions', type: "{ label: string; icon?: IconName; tone?: 'negative'; onPress: () => void | Promise<void> }[]", required: true, note: 'One to three. More than three go in the third as a menu called More.' },
    { name: 'onClear', type: '() => void', required: true, note: 'The cross, and Escape.' },
    { name: 'noun', type: '{ one: string; many: string }', note: 'What they are: photo, photos. Without it the bar says 3 chosen.' },
    { name: 'total', type: 'number', note: 'How many there are in all. Needs onAll.' },
    { name: 'onAll', type: '() => void', note: 'Chooses all of them.' },
    { name: 'within', type: 'boolean', default: 'false', note: 'Stays inside its container and not at the foot of the window.' },
  ],
  tokens: ['border.card', 'border.focus', 'color.ink', 'color.line', 'color.sunken', 'color.surface', 'motion.enter', 'motion.leave', 'motion.moveFast', 'radius.card', 'shadow.overlay', 'size.controlLg', 'size.controlMd', 'space.block', 'space.group', 'space.pair', 'space.related', 'space.tight', 'text.strong'],
  usage: `<PhotoGrid
  label="Your photographs"
  pictures={photos}
  chosen={chosen}
  onChoose={setChosen}
/>
<SelectionBar
  count={chosen.length}
  noun={{ one: 'photo', many: 'photos' }}
  onClear={() => setChosen([])}
  actions={[
    { label: 'Share', icon: 'send', onPress: share },
    { label: 'Download', icon: 'download', onPress: download },
    { label: 'Delete', icon: 'delete', tone: 'negative', onPress: remove },
  ]}
/>`,
  examples: [
    { title: 'Choosing all of them', code: `<SelectionBar
  count={chosen.length}
  total={48}
  onAll={chooseAll}
  onClear={clear}
  actions={[{ label: 'Archive', icon: 'folder', onPress: archive }]}
/>` },
  ],
  wrong: { code: `<SelectionBar count={0} actions={actions} onClear={clear} />\n<Text>Select items to see actions</Text>`, why: 'A line that explains something that is not there. The tick on each thing is what tells people they can choose.', instead: `<SelectionBar count={chosen.length} actions={actions} onClear={clear} />` },
  accessibility: ['A toolbar with a name: 3 photos chosen. Arrow keys move between its buttons.', 'The number is announced when it changes. Focus is never taken from the list.', 'It comes straight after the list in the tab order.', 'Escape clears the choice, and focus goes back to the last thing chosen.'],
  motion: ['It rises from the foot when the first is chosen, and drops in half the time when the last is let go.', 'The number rolls: up for more, down for fewer.', 'It does not move while people go on choosing.', 'With reduced motion it only fades.'],
  responsive: ['On a phone it is as wide as the screen less its margins, and shows icons with their words read aloud.', 'It stands above a TabBar, and leaves room under the list so that the last row can be reached.'],
  performance: ['One small bar, drawn only while something is chosen.'],
  notesForAI: ['Up to three actions, with the one that deletes last.', 'Say in each label what it does. The bar says to how many.', 'Delete at once and offer Undo in a Toast. Ask first only when it cannot be undone.', 'Do not draw it yourself under a Table. Pass actions to the Table.'],
};
