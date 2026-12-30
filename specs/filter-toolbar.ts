import type { Spec } from './types.ts';

export const filterToolbar: Spec = {
  name: 'FilterToolbar', status: 'built',
  purpose: 'Search, filters and sorting in one line above a list, with what is on shown below.',
  useWhen: ['A list of more than about 20 that people narrow down in more than one way.'],
  avoidWhen: [
    { when: 'One set of short words is enough.', use: 'ChipGroup' },
    { when: 'Only searching is needed.', use: 'Input' },
    { when: 'It changes how the same things are shown.', use: 'SegmentedControl' },
  ],
  variants: [
    { name: 'full', use: 'Search, filters and sorting. Leave out any you do not need.' },
    { name: 'sentences', use: 'With how or takes on a filter, or more than four of them. For lists people ask hard questions of.' },
    { name: 'folded', use: 'By itself on a phone. Search, and one Filters button.' },
  ],
  states: [
    { name: 'nothing on', behaviour: 'The search field, one button for each filter, and the sorting at the end.' },
    { name: 'choosing', behaviour: 'A filter opens a list with ticks and how many each would leave. The list below changes at once.' },
    { name: 'some on', behaviour: 'Each choice is a tag with a cross, then Clear all. The filter’s own button shows how many.' },
    { name: 'counting', behaviour: 'The number of results stays, muted, until the new one is known.' },
    { name: 'nothing found', behaviour: 'The toolbar stays as it is. The list draws an EmptyState with a way to clear.' },
    { name: 'a filter as a sentence', behaviour: 'Each tag reads as words in three parts that can each be pressed: Due, before, 1 April. Then a cross.' },
    { name: 'changing how', behaviour: 'Pressing the middle part opens the few ways that make sense for it.' },
    { name: 'adding one', behaviour: 'Add a filter lists what is left, with a search past eight. Its answers open straight after.' },
    { name: 'a view', behaviour: 'The views sit above as a line of names. Choosing one sets everything at once.' },
    { name: 'changed since', behaviour: 'A dot by the name of the view, with Keep, and Put back.' },
    { name: 'nothing on, as sentences', behaviour: 'Only Add a filter. Clear all goes when there is nothing to clear.' },
  ],
  required: {
    loading: { state: 'counting' },
    empty: { state: 'nothing found' },
    error: { page: 'Put an Alert in place of the list below it.' },
  },
  keyboard: [{ keys: ['↓', 'Enter'], does: 'Opens a filter.' }, { keys: ['↑', '↓'], does: 'Moves through its choices. Letters jump.' }, { keys: ['Space'], does: 'Puts one on or takes it off. The list stays open.' }, { keys: ['Esc'], does: 'Closes it.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'What is being narrowed down: Orders. Read aloud.' },
    { name: 'value', type: '{ search: string; on: Record<string, string[]>; how?: Record<string, How>; sort?: string }', required: true, note: 'Everything that is set, in one piece. Easy to keep in the address. how is is, isNot, before, after, more or less, by filter id. Without it, the first way that filter allows.' },
    { name: 'onChange', type: '(value: Value) => void', required: true, note: 'Gets the whole new value. Typing waits a moment first.' },
    { name: 'filters', type: "{ id: string; label: string; one?: boolean; takes?: 'choice' | 'date' | 'amount'; how?: How[]; options?: { value: string; label: string; count?: number }[] }[]", note: 'One to four, or more behind Add a filter. one allows a single choice. With how or takes they read as sentences. takes is what the answer is, and options are its answers. A day without options is chosen in a calendar, and an amount is typed.' },
    { name: 'sorts', type: '{ value: string; label: string }[]', note: 'In words: Newest first. The first is the usual one.' },
    { name: 'searchFor', type: 'string', note: 'What the search looks through: Order number or name. Leave out for no search.' },
    { name: 'results', type: 'string', note: 'How many are left, with the noun: 24 orders.' },
    { name: 'views', type: '{ id: string; label: string; value: Value; shared?: boolean }[]', note: 'Sets kept under a name: Late and unpaid. The first is the usual one.' },
    { name: 'view', type: 'string', note: 'The id of the view that is open.' },
    { name: 'onView', type: '(id: string) => void', note: 'Someone chose another view. onChange gets its value as well.' },
    { name: 'onKeep', type: '(value: Value, as: { id: string } | { label: string }) => Promise<true | string>', note: 'Keeps what is set, in this view or under a new name.' },
  ],
  tokens: ['border.card', 'border.control', 'border.divider', 'border.focus', 'color.action', 'color.canvas', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.onAction', 'color.soft', 'color.sunken', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.leaveSmall', 'motion.move', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.card', 'radius.control', 'radius.sheet', 'radius.tag', 'shadow.overlay', 'size.controlLg', 'size.controlMd', 'size.controlSm', 'size.iconLg', 'size.iconMd', 'size.row', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.body', 'text.button', 'text.caption', 'text.heading', 'text.small', 'text.strong'],
  usage: `<FilterToolbar
  label="Orders"
  value={shown}
  onChange={setShown}
  searchFor="Order number or name"
  filters={[
    { id: 'status', label: 'Status', options: statuses },
    { id: 'paid', label: 'Payment', one: true, options: payments },
  ]}
  sorts={[
    { value: 'newest', label: 'Newest first' },
    { value: 'total', label: 'Largest first' },
  ]}
  results="24 orders"
/>`,
  examples: [
    { title: 'Filters alone', code: `<FilterToolbar
  label="People"
  value={shown}
  onChange={setShown}
  filters={[{ id: 'team', label: 'Team', options: teams }]}
/>` },
    { title: 'Filters as sentences, and views that are kept', code: `<FilterToolbar
  label="Orders"
  value={value}
  onChange={setValue}
  filters={[
    { id: 'state', label: 'State', how: ['is', 'isNot'], options: states },
    { id: 'due', label: 'Due', takes: 'date', how: ['before', 'after'] },
    { id: 'total', label: 'Total', takes: 'amount', how: ['more', 'less'] },
  ]}
  views={views}
  view={view}
  onView={setView}
  onKeep={keepView}
/>` },
  ],
  wrong: { code: `<FilterToolbar label="Rooms" value={shown} onChange={setShown} filters={nineFilters} />`, why: 'Nine filters in a row, most never used. People have to read all of them to find one.', instead: `<FilterToolbar label="Rooms" value={shown} onChange={setShown} filters={statusAndFloor} results="18 rooms" />` },
  accessibility: ['A search landmark with a name.', 'Each filter button says what it is and how many are on: Status, 2 on.', 'The new number of results is announced after a pause, not on each letter.', 'When a tag is taken off, focus goes to the next one.'],
  motion: ['A choice flies from the list to its place as a tag, and the others glide along to make room.', 'Taking one off closes the gap. The figure in the results rolls.', 'The search field grows while it is in use, when there is room.', 'A new tag opens at the end of the line, already choosing.', 'Between views the tags that both have stay, and slide to their place.', 'With reduced motion they fade.'],
  responsive: ['On a phone the filters and sorting go into a Sheet behind one Filters button with a count. Its main button says what they will get: Show 24 orders.', 'The tags stay on one line that scrolls sideways.'],
  performance: ['Typing waits 250 ms before onChange.', 'Leave out the counts if they are slow to work out.'],
  notesForAI: ['Keep value in the address, so Back and sharing work.', 'Results change as people choose. There is no Apply button on a wide screen.', 'Put the most used filter first, and leave out those that nobody needs.', 'It goes straight above the List, with no Card around it.', 'Start with the simple form. Give how only where people have asked for it.', 'Every filter must be true at once. There is no Or: choose several answers in one filter for that.', 'Name a view by the job, such as To chase today. Not by the filters in it.', 'Two or three ways each. is and is not cover most.'],
};
