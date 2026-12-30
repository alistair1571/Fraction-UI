import type { Spec } from './types.ts';

export const popover: Spec = {
  name: 'Popover', status: 'built',
  purpose: 'Opens a small panel beside the button that belongs to it.',
  useWhen: ['A few controls that change what is behind them, such as columns to show.', 'Asking before something small that cannot be undone, with action.'],
  avoidWhen: [
    { when: 'It is a list of actions.', use: 'Menu' },
    { when: 'It is a form with something to save.', use: 'Sheet' },
    { when: 'What it asks about is serious, or could fail.', use: 'Dialog' },
    { when: 'It only names an icon.', use: 'Tooltip' },
  ],
  variants: [
    { name: 'button', use: 'The default. A word and a chevron.' },
    { name: 'icon', use: 'An icon, where the word will not fit.' },
    { name: 'with an action', use: 'A question, with Cancel and one answer. The button then has no chevron.' },
  ],
  states: [
    { name: 'something new', behaviour: 'With count. The number sits at the top corner of the icon, and stays until things are read. Opening does not clear it.' },
    { name: 'closed', behaviour: 'A plain secondary Button or IconButton.' },
    { name: 'open', behaviour: 'The panel floats under the button. The button stays filled.' },
    { name: 'asking', behaviour: 'Focus starts on Cancel. Either answer closes it.' },
  ],
  required: {
    loading: { page: 'Put a Skeleton inside it.' },
    empty: { page: 'Put one sentence inside it.' },
    error: { page: 'Say it inside, beside what failed.' },
  },
  keyboard: [{ keys: ['Enter', 'Space'], does: 'Opens the panel. Focus goes to the first control, or to Cancel for a question.' }, { keys: ['Tab'], does: 'Moves through the panel, then on to the page, which closes it.' }, { keys: ['Esc'], does: 'Closes it and goes back to the button.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'Names the button. Shown, or read aloud with an icon.' },
    { name: 'children', type: 'ReactNode', note: 'What the panel holds.' },
    { name: 'title', type: 'string', note: 'A heading in the panel. A question when there is an action.' },
    { name: 'detail', type: 'string', note: 'One sentence under the title.' },
    { name: 'action', type: "{ label: string; onPress: () => void; variant?: 'primary' | 'danger' }", note: 'Asks before doing it. Needs a title. Adds Cancel by itself.' },
    { name: 'icon', type: 'IconName', note: 'Shows this in place of the word.' },
    { name: 'count', type: '{ count: number; label: string }', note: 'With icon. Draws a CountBadge on the button, read aloud after its name. 0 draws nothing.' },
    { name: 'about', type: 'string', note: 'What it acts on, read aloud. For buttons that repeat down a list.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", note: 'Matches the buttons beside it.' },
  ],
  tokens: ['border.card', 'border.focus', 'color.action', 'color.canvas', 'color.data1', 'color.data2', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.onAction', 'color.soft', 'color.sunken', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.leaveSmall', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.buttonLg', 'radius.card', 'radius.control', 'radius.sheet', 'shadow.overlay', 'size.controlLg', 'size.controlMd', 'size.controlSm', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.button', 'text.micro', 'text.strong'],
  usage: `<Popover label="Columns" title="Columns to show">
  <Checkbox label="Due date" value={due} onChange={setDue} />
  <Checkbox label="Owner" value={owner} onChange={setOwner} />
</Popover>`,
  examples: [
    { title: 'A bell with a count', code: `<Popover
  label="Notifications"
  icon="notifications"
  count={{ count: unread, label: 'new notifications' }}
>
  <NotificationList items={news} onRead={markRead} />
</Popover>` },
    { title: 'Asking before something small', code: `<Popover
  label="Remove"
  about="Ada Marlow"
  title="Remove Ada from this project?"
  detail="They lose access straight away."
  action={{ label: 'Remove Ada', variant: 'danger', onPress: removeAda }}
/>` },
  ],
  wrong: { code: `<Popover label="Delete workspace" title="Are you sure?" action={{ label: 'OK', onPress: deleteAll }} />`, why: 'Everything would go, from a small panel that a stray press can answer. The words do not say what happens either.', instead: `<Dialog
  open={asking}
  onClose={stopAsking}
  title="Delete the Northside workspace?"
  detail="All 214 orders go with it. This cannot be undone."
  action={{ label: 'Delete workspace', variant: 'danger', onPress: deleteAll }}
/>` },
  accessibility: ['The button says that it opens something, and whether it is open.', 'Focus goes into the panel, and back to the button when it closes.', 'Escape or a press outside closes it, and counts as Cancel.', 'The rest of the page stays readable and usable, unlike with a Dialog.'],
  motion: ['The count pops in, and rolls when it changes. The bell swings once, a little, for the first new one.', 'Unrolls from the button that opened it, and slides up from the bottom on a phone.'],
  responsive: ['On phones, and always in an app, it opens from the bottom of the screen, as Menu does.', 'On wide screens it opens upwards when there is no room below. It is never wider than 320.'],
  performance: ['The contents are drawn only while it is open.'],
  notesForAI: ['A count is only for things that wait for this person. Over 99 it says 99+.', 'First ask whether the action can simply happen, with a Toast offering Undo. That is better than any question.', 'What is changed inside applies at once. If it needs a Save button, use a Sheet.', 'Never open one from inside another, and never hold a Menu in one.', 'The title is a question and the action repeats its verb. Never Are you sure and OK.'],
};
