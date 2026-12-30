import type { Spec } from './types.ts';

export const articleText: Spec = {
  name: 'ArticleText', status: 'built',
  purpose: 'Long writing, set so that people read to the end.',
  useWhen: ['An article, a guide, a story or a policy, from a few paragraphs up.'],
  avoidWhen: [
    { when: 'It is one or two sentences in an app.', use: 'Text' },
    { when: 'It is facts about one thing.', use: 'DetailsList' },
    { when: 'It is the first screen of a site.', use: 'Hero' },
  ],
  variants: [
    { name: 'article', use: 'The default. A title, who wrote it, when, and the writing.' },
    { name: 'writing only', use: 'With no title. For a policy, or words that come from a system.' },
    { name: 'with its contents', use: 'With contents. A TableOfContents beside it when there are four headings or more.' },
  ],
  states: [
    { name: 'default', behaviour: 'One column of about 66 letters. Pictures may be wider, and side notes sit in the margin.' },
    { name: 'pointing at a heading', behaviour: 'A small link sign beside it copies the address of that part.' },
    { name: 'pointing at a note', behaviour: 'The number and its note light up together.' },
    { name: 'a picture opened', behaviour: 'It grows from its place to fill the screen, and goes back to it.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves through links, side notes, headings to copy and pictures.' }, { keys: ['Enter'], does: 'Opens a note or a picture, or copies an address.' }, { keys: ['Esc'], does: 'Closes the picture and goes back to its place.' }],
  props: [
    { name: 'children', type: 'ReactNode', required: true, note: 'Plain elements: p, h2, h3, ul, ol, blockquote, table, pre. Styled by where they are, so words from a system need no changes.' },
    { name: 'title', type: 'string', note: 'The title. It is the h1.' },
    { name: 'intro', type: 'string', note: 'One or two sentences that say what it is about.' },
    { name: 'by', type: '{ name: string; photo?: string; href?: string }', note: 'Who wrote it.' },
    { name: 'date', type: 'string', note: 'When it came out, and when it was last changed if that matters.' },
    { name: 'minutes', type: 'number', note: 'How long it takes to read.' },
    { name: 'contents', type: 'boolean', default: 'false', note: 'Lists the headings beside it.' },
  ],
  parts: [
    { name: 'ArticlePicture', purpose: 'A picture with its caption, as wide as the words or wider.', props: [
      { name: 'src', type: 'string', required: true, note: 'The picture.' },
      { name: 'alt', type: 'string', required: true, note: 'What it shows, for people who cannot see it.' },
      { name: 'caption', type: 'string', note: 'What to notice, and who took it.' },
      { name: 'wide', type: 'boolean', default: 'false', note: 'Wider than the words on a large screen.' },
    ] },
    { name: 'ArticleNote', purpose: 'A side note, beside the line it belongs to.', props: [
      { name: 'children', type: 'ReactNode', required: true, note: 'One or two sentences.' },
    ] },
  ],
  tokens: ['border.divider', 'border.focus', 'color.canvas', 'color.data1', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.sunken', 'motion.effect', 'motion.effectFast', 'motion.enterSmall', 'motion.moveFast', 'radius.card', 'radius.tag', 'size.controlSm', 'size.iconLg', 'space.block', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.section', 'space.tight', 'text.caption', 'text.display', 'text.heading', 'text.lead', 'text.micro', 'text.small', 'text.strong', 'text.subtitle'],
  usage: `<ArticleText title="The wettest June in ten years" intro="Eleven cafés, thirty days of rain, and what people bought instead of ice cream." by={{ name: 'Jo Ferris' }} date="1 July 2026" minutes={6}>
  <p>It rained on the first, and it did not stop until the nineteenth.<ArticleNote>Rain gauge at Whitby harbour, June 2026.</ArticleNote></p>
  <h2>Soup in summer</h2>
  <p>By the second week, Quill’s had put soup back on the board.</p>
</ArticleText>`,
  examples: [{ title: 'With a picture', code: `<ArticleText>
  <p>Marta kept every list, pinned up by the oven.</p>
  <ArticlePicture
    src={lists}
    alt="Thirty printed lists on a kitchen wall"
    caption="June, at Quill’s"
    wide
  />
</ArticleText>` }],
  wrong: { code: `<Card title="Our story"><Text>{twelveParagraphs}</Text></Card>`, why: 'Long writing in a card, in the text size of a form, across the whole screen. Nobody gets to the end.', instead: `<ArticleText title="Our story">{twelveParagraphs}</ArticleText>` },
  accessibility: ['Headings go down one level at a time, and make the contents list.', 'A side note is read straight after the line it belongs to.', 'Text can be made twice as large with nothing cut off.', 'A quote from a person says who.'],
  motion: ['An opened picture grows from its place and returns to it.', 'The words never move. Nothing fades in as people read.', 'With reduced motion the picture fades in at full size.'],
  responsive: ['Under 1100 side notes open under their line when the number is pressed.', 'Wide pictures reach the edges of a phone.', 'Tables and code scroll inside their own box.'],
  performance: ['Pictures keep their place before they load, so the line being read never jumps.'],
  notesForAI: ['Real words. Never fill it with lorem ipsum or your own guess at the story.', 'A heading every three to five paragraphs, that says what the part says.', 'One quote pulled out at most, and only if someone said it.', 'No large first letter, and no line of share buttons.'],
};
