import type { Spec } from './types.ts';

export const menu: Spec = {
  name: 'Menu', status: 'built',
  purpose: 'Keeps the less common actions for one thing behind one button.',
  useWhen: ['Two to about eight actions on a row, a card or a page, when showing them all would crowd it.'],
  avoidWhen: [
    { when: 'There is one action, or two that matter equally. Show them.', use: 'Button' },
    { when: 'It picks an answer that stays chosen.', use: 'Select' },
    { when: 'It moves between parts of a page.', use: 'Tabs' },
  ],
  variants: [
    { name: 'icon', use: 'The default. Three dots at the end of a row or card header.' },
    { name: 'button', use: 'A word and a chevron, for a toolbar: Export.' },
    { name: 'person', use: 'With person. Someone’s picture and name, for their account, settings and signing out.' },
    { name: 'team', use: 'With person, and one item chosen. Moves between teams or workspaces.' },
  ],
  states: [
    { name: 'closed', behaviour: 'A plain IconButton, or a secondary Button with a chevron.' },
    { name: 'open', behaviour: 'The list floats under the button and lines up with its end. The button stays filled.' },
    { name: 'hover', behaviour: 'Sunken fill behind the action. The same when arrow keys reach it.' },
    { name: 'negative', behaviour: 'An action that destroys something is last, under a divider, in the negative colour.' },
    { name: 'chosen', behaviour: 'A tick on the one in use. It moves to the new one, and then the menu closes.' },
    { name: 'more than eight choices', behaviour: 'A search field at the top of the list, as in Combobox.' },
    { name: 'disabled', behaviour: 'Muted, with a detail that says why. Hide it if it can never apply.' },
    { name: 'right-click', behaviour: 'With rightClick, opens at the pointer from anywhere on its row or card, or on a phone when that is held down. Shift and right-click still opens the browser’s own.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { page: 'Leave out the button when there is nothing in it.' },
    error: { page: 'Say what went wrong beside it. It only goes back to how it was.' },
  },
  keyboard: [
    { keys: ['Enter', 'Space', '↓'], does: 'Opens the list on the first action.' }, { keys: ['↑'], does: 'Opens the list on the last action.' }, { keys: ['↑', '↓'], does: 'Moves through the actions, and round again.' }, { keys: ['Home', 'End'], does: 'Moves to the first or last action.' },
    { keys: ['A–Z'], does: 'Jumps to an action by name.' }, { keys: ['Enter', 'Space'], does: 'Chooses the action.' }, { keys: ['Esc'], does: 'Closes the list and goes back to the button.' }, { keys: ['Shift', 'F10'], does: 'With rightClick, opens the list from the button.' },
  ],
  props: [
    { name: 'label', type: 'string', required: true, note: 'Names the button. Shown with look="button", otherwise read aloud.' },
    { name: 'items', type: "{ label: string; onPress?: () => void; href?: string; icon?: IconName; detail?: string; tone?: 'negative'; disabled?: boolean; chosen?: boolean; face?: { name: string; src?: string }; apart?: boolean }[]", required: true, note: 'Verbs, most used first. Negative ones are always drawn last. chosen shows a tick, face puts an Avatar before the words, and apart draws a line above.' },
    { name: 'about', type: 'string', note: 'What the actions apply to, read aloud. For menus that repeat down a list.' },
    { name: 'person', type: '{ name: string; detail?: string; src?: string }', note: 'Makes the button an Avatar with a name, and puts both at the top of the menu. With a chosen item it is a team, and its picture is square.' },
    { name: 'look', type: "'icon' | 'button'", default: "'icon'", note: 'Three dots, or the label with a chevron. With person: the picture alone, or with the name, which is then the default.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", note: 'Matches the buttons beside it.' },
    { name: 'rightClick', type: 'boolean', default: 'false', note: 'Also opens on right-click or long press, anywhere on the ListRow or Card it sits in.' },
  ],
  tokens: ['border.card', 'border.divider', 'border.focus', 'color.action', 'color.canvas', 'color.data1', 'color.data2', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.onAction', 'color.soft', 'color.sunken', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.leaveSmall', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.buttonLg', 'radius.card', 'radius.control', 'radius.sheet', 'radius.tag', 'shadow.overlay', 'size.controlLg', 'size.controlMd', 'size.controlSm', 'size.iconMd', 'size.row', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.body', 'text.button', 'text.caption', 'text.heading', 'text.strong'],
  usage: `<Menu
  label="More"
  about="invoice 1042"
  items={[
    { label: 'Download PDF', onPress: download },
    { label: 'Send again', onPress: sendAgain },
    { label: 'Delete', tone: 'negative', onPress: askToDelete },
  ]}
/>`,
  examples: [
    { title: 'At the end of a row', code: `<ListRow
  title="Pier Studio"
  value="£480.00"
  trailing={<Menu label="More" about="Pier Studio" items={invoiceActions} />}
/>` },
    { title: 'With right-click', code: `<ListRow
  title="Invoice 1042"
  detail="Pier Studio"
  trailing={<Menu label="More" about="invoice 1042" rightClick items={invoiceActions} />}
/>` },
    { title: 'In a toolbar', code: `<Menu label="Export" look="button" items={formats} />` },
    { title: 'Someone’s account', code: `<Menu
  label="Your account"
  person={{ name: 'Ada Marlow', detail: 'ada@northside.co' }}
  items={[
    { label: 'Settings', href: '/settings' },
    { label: 'Help', href: '/help' },
    { label: 'Sign out', onPress: signOut, apart: true },
  ]}
/>` },
    { title: 'Changing team', code: `<Menu
  label="Change team"
  person={{ name: 'Northside' }}
  items={[
    {
      label: 'Northside',
      face: { name: 'Northside' },
      chosen: true,
      onPress: stay,
    },
    {
      label: 'Pier Studio',
      face: { name: 'Pier Studio' },
      chosen: false,
      onPress: goToPier,
    },
    { label: 'New team', href: '/teams/new', apart: true },
  ]}
/>` },
  ],
  wrong: { code: `<Menu label="More" items={[{ label: 'Pay invoice', onPress: pay }]} />`, why: 'The one thing people came to do is hidden behind three dots.', instead: `<Button label="Pay invoice" onPress={pay} />` },
  accessibility: ['A button that opens a menu, and says whether it is open.', 'Arrow keys move, Enter chooses, Escape closes. Typing a letter jumps to an action.', 'Focus goes to the first action, and back to the button when it closes.', 'A negative action says what it does in words. The colour only repeats it.'],
  motion: ['Unrolls from the button that opened it: down, or up when there is no room below. One highlight travels between the items.', 'On a new choice the tick draws itself, the menu closes, and the new name rolls into the button.', 'On a phone it slides up from the bottom and does not fade.'],
  responsive: ['On phones, and always in an app, it opens from the bottom of the screen with rows at least 48 high and a title saying what it is about.', 'On wide screens it opens upwards when there is no room below.'],
  performance: ['Actions are drawn only while it is open.'],
  notesForAI: ['Show the most used action as a Button and put the rest here. Never hide the main one.', 'Pass about when the menu repeats, or a screen reader hears More, More, More.', 'Something that cannot be undone opens a Dialog. Something that can, just happens, with a Toast offering Undo.', 'Use icons on every action or on none.', 'rightClick is for lists people work in all day, on a row or card that does not itself open something. The three dots stay, because right-click is never the only way. Leave it off on marketing pages and on text people may want to copy.', 'For someone’s account: six lines at most, with Sign out last, apart and not negative, because nothing is lost by it. It goes in bottom on the Sidebar, or at the end of a top bar with look="icon".', 'For teams: leave it out until someone has a second one. Set chosen on every team, true for one. After a change, go to the same page in the new team if it has one. It goes in top on the Sidebar.'],
};
