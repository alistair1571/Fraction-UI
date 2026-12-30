import type { Spec } from './types.ts';

export const reactions: Spec = {
  name: 'Reactions', status: 'built',
  purpose: 'Short answers under a message: seen, agreed, thanks.',
  useWhen: ['Many people would otherwise write Thanks or Agreed.'],
  avoidWhen: [
    { when: 'It is a score of something.', use: 'Rating' },
    { when: 'It decides something. Then it needs a name and a date.', use: 'Comments' },
    { when: 'Someone chooses one of a few answers in a form.', use: 'ChipGroup' },
  ],
  variants: [
    { name: 'default', use: 'The ones given so far, then a button to add.' },
    { name: 'read only', use: 'Without onReact. For an archive.' },
  ],
  states: [
    { name: 'none yet', behaviour: 'Only the button, and only while the message is pointed at or in focus.' },
    { name: 'given', behaviour: 'A small pill with the emoji and how many. Yours has a darker edge and a heavier number.' },
    { name: 'pointing', behaviour: 'Says who: Asha, Tom and you.' },
    { name: 'adding', behaviour: 'A row of six opens beside the button, then one that opens EmojiPicker.' },
    { name: 'taken back', behaviour: 'Pressing yours again takes it off. The last one closes its pill.' },
    { name: 'could not save', behaviour: 'It goes back to how it was, and a Toast is not needed.' },
  ],
  required: {
    loading: { never: 'A press shows at once, and is put back if it fails.' },
    empty: { state: 'none yet' },
    error: { state: 'could not save' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves through the pills, then to the button that adds one.' }, { keys: ['Enter', 'Space'], does: 'Gives it or takes it back.' }, { keys: ['←', '→'], does: 'Move along the six.' }, { keys: ['Esc'], does: 'Closes the six, and goes back to the button.' }],
  props: [
    { name: 'about', type: 'string', required: true, note: 'What they are on, read aloud: Asha’s message.' },
    { name: 'given', type: '{ emoji: string; names: string[]; mine?: boolean }[]', required: true, note: 'In the order they first came. names holds everyone else who gave it.' },
    { name: 'onReact', type: '(emoji: string) => Promise<boolean | void>', note: 'Gives it, or takes it back. Return false and it goes back.' },
    { name: 'quick', type: 'string[]', default: "['👍', '❤️', '😂', '🎉', '👀', '✅']", note: 'Up to six that suit the place.' },
    { name: 'only', type: 'boolean', default: 'false', note: 'Only the quick ones. No EmojiPicker.' },
  ],
  tokens: ['border.card', 'border.control', 'border.focus', 'color.action', 'color.canvas', 'color.controlLine', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.onAction', 'color.soft', 'color.sunken', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.enter', 'motion.enterSmall', 'motion.leave', 'motion.leaveSmall', 'motion.moveFast', 'motion.touch', 'radius.button', 'radius.buttonLg', 'radius.card', 'radius.control', 'radius.sheet', 'shadow.overlay', 'size.controlLg', 'size.controlMd', 'size.controlSm', 'space.group', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.caption', 'text.micro'],
  usage: `<Reactions
  about="Asha’s message"
  given={message.reactions}
  onReact={(emoji) => react(message.id, emoji)}
/>`,
  examples: [
    { title: 'Only a few answers', code: `<Reactions about="The plan for Friday" given={given} onReact={react} quick={['👍', '👀']} only />` },
  ],
  wrong: { code: `<Reactions about="The quote for £4,200" given={given} onReact={approve} quick={['👍', '👎']} only />`, why: 'A thumb can be pressed by accident and taken back in silence. Money needs a clear yes from a named person.', instead: `<Button label="Approve the quote" onPress={approve} />` },
  accessibility: ['Each pill is a button that is on or off: Thumbs up, 3, with yours.', 'Who gave it is in the name, not only on pointing.', 'A change is announced once. Reactions from others are not read out.'],
  motion: ['Pressing one gives a small bounce, and the number rolls to the next.', 'A new pill opens from nothing and pushes the others along. The last one closes the same way.', 'The six come in one after another from the button.', 'No hearts float up the screen.'],
  responsive: ['Pills wrap onto more lines.', 'On a phone the six come with a long press on the message, above the finger.'],
  performance: ['The number changes at once, before the server answers.'],
  notesForAI: ['ChatThread and Comments draw these by themselves. Use this alone on other things.', 'Choose quick for the place. A work app rarely needs 😂.', 'Never use a reaction as an approval, a vote that counts or a signature.', 'No reaction that shames, such as a clown.'],
};
