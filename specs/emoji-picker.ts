import type { Spec } from './types.ts';

export const emojiPicker: Spec = {
  name: 'EmojiPicker', status: 'built',
  purpose: 'Finds one emoji, by its name or by looking.',
  useWhen: ['Someone adds an emoji to a message, a reaction or the name of a page.'],
  avoidWhen: [
    { when: 'Five or six answers are enough.', use: 'Reactions' },
    { when: 'It chooses an icon for the interface. Those are drawn, not emoji.', use: 'Icon' },
    { when: 'It scores something.', use: 'Rating' },
  ],
  variants: [{ name: 'default', use: 'Search, then the ones used lately, then all of them in groups. In a Popover.' }],
  states: [
    { name: 'default', behaviour: 'The ones used lately first. A row of small tabs jumps to each group.' },
    { name: 'pointing', behaviour: 'The emoji grows a little, and its name shows along the bottom.' },
    { name: 'searching', behaviour: 'One list of what matches. Everyday words work: sad finds crying face, and ok finds thumbs up.' },
    { name: 'no match', behaviour: 'Says No emoji for “mortgage”.' },
    { name: 'skin tone', behaviour: 'One choice at the bottom, remembered for every hand and person.' },
    { name: 'loading', behaviour: 'Grey circles in the grid while the list arrives.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { state: 'no match' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves from the search to the groups, the grid and the skin tones.' }, { keys: ['↑', '↓', '←', '→'], does: 'Move through the grid. Down from the search goes into it.' }, { keys: ['Enter'], does: 'Picks the emoji.' }, { keys: ['Esc'], does: 'Closes the panel it is in.' }],
  props: [
    { name: 'onPick', type: '(emoji: string) => void', required: true, note: 'Gets the emoji itself.' },
    { name: 'recent', type: 'string[]', note: 'The ones this person used last, newest first. Shows two rows.' },
    { name: 'tone', type: '0 | 1 | 2 | 3 | 4 | 5', default: '0', note: 'The skin tone they chose. 0 is yellow.' },
    { name: 'onTone', type: '(tone: 0 | 1 | 2 | 3 | 4 | 5) => void', note: 'Keep it with the person. Shows the choice.' },
  ],
  tokens: ['border.card', 'border.control', 'border.divider', 'border.focus', 'color.action', 'color.canvas', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.negative', 'color.sunken', 'color.surface', 'color.tray', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.leaveSmall', 'motion.move', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.card', 'radius.control', 'radius.sheet', 'radius.tag', 'shadow.control', 'shadow.overlay', 'size.controlLg', 'size.controlMd', 'size.controlSm', 'size.iconMd', 'size.row', 'space.group', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.body', 'text.caption', 'text.small', 'text.strong'],
  usage: `<Popover label="Add an emoji" icon="add">
  <EmojiPicker onPick={insert} recent={recent} tone={tone} onTone={setTone} />
</Popover>`,
  examples: [
    { title: 'On its own', code: `<EmojiPicker onPick={(emoji) => setPage({ ...page, emoji })} />` },
  ],
  wrong: { code: `<Button label="🗑️ Delete" variant="danger" onPress={remove} />`, why: 'An emoji looks different on every device and is read aloud as wastebasket Delete. Emoji are for what people write.', instead: `<Button label="Delete" variant="danger" onPress={remove} />` },
  accessibility: ['A grid that arrow keys move through. Enter picks and Escape closes.', 'Every emoji has its name. The focus starts in the search field.', 'How many match is announced after a pause in typing.'],
  motion: ['The emoji under the pointer grows with a small bounce, as it is being touched.', 'The marker slides between group tabs, and follows as people scroll.', 'The chosen one flies nowhere. The panel closes and the emoji is where it belongs.'],
  responsive: ['320 wide with eight across. On a phone it is a Sheet with larger targets of 44.', 'In an app the keyboard has its own. Offer this for reactions only.'],
  performance: ['The list is fetched when it is first opened. It is about 40 KB.', 'Only the rows in view are drawn.'],
  notesForAI: ['They are the device’s own emoji. No picture set is loaded.', 'Never use emoji in labels, headings or buttons of the interface.', 'Keep recent and tone with the person, not the page.'],
};
