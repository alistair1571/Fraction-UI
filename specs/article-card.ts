import type { Spec } from './types.ts';

export const articleCard: Spec = {
  name: 'ArticleCard', status: 'built',
  purpose: 'One article, story or project in a list, with a way in.',
  useWhen: ['A page of articles or work, or two or three at the end of an article.'],
  avoidWhen: [
    { when: 'It is a thing in an app, not something to read.', use: 'ListRow' },
    { when: 'It is a group of facts or controls.', use: 'Card' },
    { when: 'It is a file.', use: 'TreeView' },
  ],
  variants: [
    { name: 'with a picture', use: 'The default. The picture, then the title, then the date.' },
    { name: 'in a line', use: 'With line. The date, the title and a small picture in one row, for a long list.' },
    { name: 'first', use: 'With first. The newest, larger, with its intro beside the picture.' },
  ],
  states: [
    { name: 'default', behaviour: 'No frame and no shadow. The picture has the corners of a card, and the words sit under it.' },
    { name: 'pointing', behaviour: 'The picture moves a little closer inside its frame, and a line draws under the title.' },
    { name: 'pressed', behaviour: 'Gives a little, as Card does.' },
    { name: 'opened', behaviour: 'The picture grows from the card to the top of the article, the title moves with it, and the words come in after them.' },
    { name: 'back', behaviour: 'Going back takes the picture to its card again. A router that draws the pages itself does this only on the way in.' },
    { name: 'read', behaviour: 'The title is muted, if the site knows.' },
    { name: 'loading', behaviour: 'A Skeleton with the shape of the picture and two lines.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves from card to card.' }, { keys: ['Enter'], does: 'Opens it.' }],
  props: [
    { name: 'title', type: 'string', required: true, note: 'The title, as it is on the article.' },
    { name: 'href', type: 'string', required: true, note: 'Where it is. The whole card is the link.' },
    { name: 'date', type: 'string', note: 'When it came out: 1 July.' },
    { name: 'about', type: 'string', note: 'What kind it is, in one or two words: Story, or Kitchen.' },
    { name: 'intro', type: 'string', note: 'One sentence. Shown on the first one only.' },
    { name: 'picture', type: '{ src: string; alt: string }', note: 'A real picture from the article.' },
    { name: 'minutes', type: 'number', note: 'How long it takes to read.' },
    { name: 'line', type: 'boolean', default: 'false', note: 'In one row.' },
    { name: 'first', type: 'boolean', default: 'false', note: 'Larger, for the newest.' },
    { name: 'read', type: 'boolean', default: 'false', note: 'They have read it.' },
    { name: 'level', type: '2 | 3 | 4', default: '3', note: 'Heading level of the title.' },
    { name: 'loading', type: 'boolean', default: 'false', note: 'Before the list is there.' },
    { name: 'opens', type: 'boolean', default: 'true', note: 'The picture and the title travel to their places on the article’s page. Off when the article does not start with the same picture.' },
  ],
  tokens: ['border.divider', 'border.focus', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.sunken', 'motion.move', 'motion.moveFast', 'motion.moveSlow', 'motion.touch', 'radius.button', 'radius.card', 'space.group', 'space.inset', 'space.pair', 'space.related', 'text.body', 'text.caption', 'text.heading', 'text.title'],
  usage: `<ArticleCard
  title="The wettest June in ten years"
  href="/letters/june"
  about="Story"
  date="1 July"
  minutes={6}
  picture={{ src: harbour, alt: 'Rain over Whitby harbour' }}
/>`,
  examples: [{ title: 'A long list', code: `<ArticleCard title="Why Tuesdays are quiet" href="/letters/tuesdays" date="1 May" line />` }],
  wrong: { code: `<ArticleCard title="Lorem ipsum" picture={{ src: stockPhoto, alt: '' }} intro="Read more" />`, why: 'A stock photograph, and words that say nothing. The picture must come from the article.', instead: `<ArticleCard title="Why Tuesdays are quiet" href="/letters/tuesdays" date="1 May" />` },
  accessibility: ['One link, named by the title. The picture and the date are not read twice.', 'The title is a heading, so the list can be read by headings.'],
  motion: ['The picture comes a little closer, slowly, and goes back sooner.', 'As it opens, the picture and the title move together. Everything else fades out first and in last.', 'In a browser that cannot do that, or when the page is slow, it is an ordinary link.', 'With reduced motion the picture stays still, only the line shows, and the pages change at once.'],
  responsive: ['One column on a phone, then two, then three. Never four.', 'In a line, the picture stays on the right on a phone.'],
  performance: ['Pictures below the first screen load when they are near.'],
  notesForAI: ['No Read more. The whole card is the link.', 'With no real picture, use line. Never a stock photograph or a pattern.', 'All the pictures in a list have the same shape.', 'No author on every card if there is only one.', 'There is nothing to turn on. The article’s page needs an Article Text with the same picture and title, on the same site.', 'Do not load the article inside a Dialog to get the same effect.', 'In an app, navigate gets the picture and the title as well, for a navigator that can carry them across. Without one the page slides in as usual.'],
};
