import { showCost, showStill } from './showpiece.ts';
import type { Spec } from './types.ts';

export const spoiler: Spec = {
  name: 'Spoiler', status: 'built',
  purpose: 'Words or a picture hidden under fine dust, which clears when it is pressed.',
  useWhen: ['The end of a story, a score or an answer that some people do not want to see yet.', 'Something people may not want seen over their shoulder, such as a code.'],
  avoidWhen: [
    { when: 'It is long, and most people want to read it.', use: 'ExpandableText' },
    { when: 'It is a password being typed.', use: 'Input' },
    { when: 'It is an answer to a question in a list.', use: 'Accordion' },
    { when: 'People may not see it at all.', use: 'UpgradePrompt' },
  ],
  variants: [
    { name: 'words', use: 'The default. In a line of text, as wide as what it hides.' },
    { name: 'picture', use: 'With block. Over a picture or a paragraph, with a word in the middle that says what is there.' },
  ],
  states: [
    { name: 'hidden', behaviour: 'Still grey dust in the shape of the words. None of them can be made out.' },
    { name: 'pointing', behaviour: 'The dust thins a little round the pointer, not enough to read.' },
    { name: 'clearing', behaviour: 'The dust blows away from where it was pressed, and the words are there as it goes.' },
    { name: 'shown', behaviour: 'Plain words. Pressing again hides them.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Goes to what is hidden.' }, { keys: ['Enter', 'Space'], does: 'Shows it, and hides it again.' }],
  props: [
    { name: 'children', type: 'ReactNode', required: true, note: 'What is hidden.' },
    { name: 'about', type: 'string', required: true, note: 'What it is, without giving it away: How the film ends. Read out while it is hidden.' },
    { name: 'block', type: 'boolean', default: 'false', note: 'For a picture or a paragraph. about then shows in the middle.' },
    { name: 'shown', type: 'boolean', note: 'When the page is in charge of it.' },
    { name: 'onShown', type: '(shown: boolean) => void', note: 'Called when it is cleared or hidden.' },
  ],
  tokens: ['border.card', 'border.focus', 'color.focus', 'color.ink', 'color.inkMuted', 'color.sunken', 'color.surface', 'motion.effectFast', 'motion.effectSlow', 'radius.button', 'radius.card', 'radius.tag', 'space.group', 'space.tight', 'text.button'],
  usage: `<Text>
  I did not expect that the lighthouse keeper <Spoiler about="How the film ends">was his own brother</Spoiler>.
</Text>`,
  examples: [{ title: 'Over a picture', code: `<Spoiler block about="The finished kitchen">
  <img src={kitchen} alt="A green kitchen with oak shelves" />
</Spoiler>` }],
  wrong: { code: '<Text>Delivery costs <Spoiler about="Delivery">£12</Spoiler></Text>', why: 'A price is not a surprise. People will feel tricked.', instead: '<Text>He opens the box and finds <Spoiler about="What is in the box">nothing at all</Spoiler>.</Text>' },
  accessibility: ['It is a button that says what is hidden: Show how the film ends.', 'The words are not in the page’s text for screen readers until they are shown, and are then read out.', 'Printed, it stays hidden and says so.'],
  motion: ['The dust does not move until it is pointed at or pressed.', 'It clears outwards from the finger, so it is plain who did it.', 'Hiding is quicker, and gathers from the edges.', showStill],
  responsive: ['In a line it breaks with the text, over two lines if needed.'],
  performance: ['One small canvas for each, made when it comes near the screen.', showCost],
  notesForAI: ['It may be used in an app, as often as the writing needs.', 'It hides from the eye only. Anyone can find the words in the page, so never use it for a secret.', 'Never hide a price, a condition, an error or a warning.', 'about must not give it away.'],
};
