import type { Spec } from './types.ts';
import { plainWords, sectionProps as s, still } from './section.ts';

export const hero: Spec = {
  name: 'Hero', status: 'built', webOnly: true,
  purpose: 'The first screen of a site: what it is, who it is for and what to do.',
  useWhen: ['The first page of a site, or a page people land on from an advert. Once.'],
  avoidWhen: [
    { when: 'It is a page inside an app.', use: 'PageHeader' },
    { when: 'It is further down the page.', use: 'FeatureSection' },
    { when: 'It is an article.', use: 'ArticleText' },
  ],
  variants: [
    { name: 'beside', use: 'The default. Words on the left and the product on the right.' },
    { name: 'above', use: 'With wide. Words first, then the product across the whole width, for something that needs room.' },
    { name: 'words', use: 'With no picture. For a studio or a person whose words are enough.' },
    { name: 'opens', use: 'With inside. The title parts in the middle to show the picture behind it, when people ask to look.' },
  ],
  states: [
    { name: 'default', behaviour: 'One serif sentence, a line of text, one button and a line of terms beside it. The product stands on the page’s wash with the one deep shadow.' },
    { name: 'the product is used', behaviour: 'The picture is the real component, so people can press it and it answers.' },
    { name: 'closed', behaviour: 'With inside. The title in two lines, with the button under it. A thin strip of the picture shows between the lines.' },
    { name: 'open', behaviour: 'With inside. The first line moves up and the second down, and the picture opens between them to its full height. The button says Close, and the lines come back faster than they parted.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves to the button, then into the picture if it can be used.' }, { keys: ['Enter', 'Space'], does: 'With inside, opens the title and closes it.' }],
  props: [
    { ...s.title, note: 'What people get, in 4 to 10 words. It is the h1.' },
    { ...s.text, required: true, note: 'What it is and who it is for, in one or two sentences.' },
    { ...s.action, required: true, note: 'One large Button. A second choice is a Link.' },
    { name: 'terms', type: 'string', note: 'What pressing it costs or starts: 30 days free, then £29 a month.' },
    { name: 'picture', type: 'ReactNode', note: 'The product itself, with figures that could be real. Or one real photograph.' },
    { name: 'inside', type: '{ label: string; picture: ReactNode }', note: 'The label of the button that opens it, and what is behind the title. Not with picture.' },
    { name: 'wide', type: 'boolean', default: 'false', note: 'Puts the picture below, across the whole width.' },
    { name: 'wash', type: 'boolean', default: 'false', note: 'Faint light at the edges of the page, behind this section.' },
  ],
  tokens: ['color.canvas', 'color.ink', 'color.inkMuted', 'motion.effectSlow', 'motion.move', 'motion.moveFast', 'radius.card', 'radius.tag', 'shadow.overlay', 'size.row', 'space.group', 'space.inset', 'space.related', 'space.section', 'text.display', 'text.lead', 'text.small', 'text.title'],
  usage: `<Hero
  title="Know what to bake before the beach fills up"
  text="Tidewell reads the weather, the tide and last year’s till, and tells a café how much to make each morning."
  action={<Button label="Ask for a trial" size="lg" href="/trial" />}
  terms="30 days free, then £29 a month"
  picture={<BakeList day={tuesday} />}
  wash
/>`,
  examples: [{ title: 'Words are enough', code: `<Hero
  title="We rebuild old boats in Whitby"
  text="A yard of four people, since 1988."
  action={<Link href="/boats" standalone>See the boats</Link>}
/>` }, { title: 'A title that opens', code: `<Hero
  title="A house that opens to the sea"
  text="Four rooms on the harbour wall in Staithes."
  action={<Button label="Ask for dates" size="lg" href="/dates" />}
  inside={{ label: 'Look inside', picture: <HouseFilm /> }}
/>` }],
  wrong: { code: `<Hero title="The all-in-one platform for modern teams" action={<><Button label="Get started" /><Button label="Learn more" /></>} />`, why: 'It could be any company. Two buttons, and neither says what happens next.', instead: `<Hero title="Rotas that are done by Thursday" text="For cafés and shops with 5 to 40 staff." action={<Button label="Make a rota" size="lg" href="/start" />} terms="Free for 5 people" />` },
  accessibility: ['The title is the only h1.', 'The words come first in the page, whichever side the picture is on.', 'A picture that can be used works by keyboard like any other part.'],
  motion: ['Nothing plays when the page opens. The words are there at once.', 'What moves is the product, when people press it.', 'The panel answers the pointer as a Card does, and no more.', 'With inside, the edges of the picture are tied to the two lines, so it is one movement. With reduced motion the picture fades in between them.'],
  responsive: ['Under 960 the picture goes below the words.', 'On a phone the title is 34, and the button is on screen without scrolling.', 'A picture that is too wide is cut off at the right edge. It is never shrunk until it cannot be read.'],
  performance: ['The title is drawn first. A photograph is loaded before anything lower down, at the size it is shown.'],
  notesForAI: ['Take the title from what a customer said it does for them.', plainWords, 'No label above the title, no badge and no row of stars.', 'Show the product with real-looking figures, never a drawing of one.', 'With inside, the title has to work in two halves. It parts at the space nearest the middle, or where you put a line break.', 'inside opens on a press, never by scrolling, and counts as the one showpiece of the page.', still],
};
