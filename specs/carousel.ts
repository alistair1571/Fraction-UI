import type { Spec } from './types.ts';

export const carousel: Spec = {
  name: 'Carousel', status: 'built',
  purpose: 'Shows a row of things that is wider than the screen, moved by hand.',
  useWhen: ['There are four to twelve things of one kind, and people browse more than they search.', 'A phone screen, where a grid would be very long.'],
  avoidWhen: [
    { when: 'They are pictures of one product.', use: 'ProductGallery' },
    { when: 'People need to see all of them to choose.', use: 'PhotoGrid' },
    { when: 'It would hold the messages at the top of a home page.', use: 'Hero' },
    { when: 'They are steps in order.', use: 'Stepper' },
  ],
  variants: [
    { name: 'several', use: 'The default. As many as fit, with the edge of the next one showing.' },
    { name: 'one', use: 'With show one. One large thing at a time, with the neighbours showing at both sides.' },
    { name: 'covers', use: 'With show covers. Records, books and films, which people know by their front. The middle one faces you, and the others stand at an angle.' },
  ],
  states: [
    { name: 'default', behaviour: 'Starts at the first. Part of the next one shows, so people know there is more.' },
    { name: 'moving', behaviour: 'Follows the finger or the trackpad, and settles with one lined up at the start.' },
    { name: 'turning', behaviour: 'With covers. They turn as they pass the middle, tied to the hand. The nearest one comes to face you, and its name fades in under it.' },
    { name: 'pressed', behaviour: 'With covers. One at the side comes to the middle. The middle one opens.' },
    { name: 'at an end', behaviour: 'The arrow for that side is muted. It does not jump back to the first.' },
    { name: 'pointing', behaviour: 'With a mouse, two arrows sit above the row at the right. They are always there, never only on hover.' },
    { name: 'all fit', behaviour: 'No arrows and no count. It is an ordinary row.' },
    { name: 'loading', behaviour: 'Skeletons of the same size, so nothing moves when they arrive.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { page: 'Leave it out, title and all.' },
    error: { page: 'Put an Alert with Try again in its place.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Goes to the arrows, then to each thing. The row follows.' }, { keys: ['←', '→'], does: 'Move the row when it has focus.' }, { keys: ['Home', 'End'], does: 'The first and the last.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'What the row holds: More from this pottery.' },
    { name: 'children', type: 'ReactNode', required: true, note: 'The things, all of one kind and one shape.' },
    { name: 'show', type: "'several' | 'one' | 'covers'", default: "'several'", note: 'one for large pictures or quotes. covers for records, books and films.' },
    { name: 'title', type: 'string', note: 'A heading at the left of the arrows. Without it the label is only read aloud.' },
    { name: 'seeAll', type: '{ label: string; href: string }', note: 'The way to the whole list. Pass it whenever there is one.' },
    { name: 'level', type: '2 | 3 | 4', default: '2', note: 'Heading level of the title.' },
    { name: 'onShown', type: '(index: number) => void', note: 'The first one in view, once it has settled.' },
    { name: 'loading', type: 'boolean', default: 'false', note: 'Before the things are there.' },
  ],
  tokens: ['border.focus', 'color.focus', 'color.ink', 'color.inkMuted', 'color.sunken', 'motion.effectSlow', 'radius.card', 'radius.tag', 'shadow.card', 'size.controlMd', 'space.group', 'space.inset', 'space.pair', 'space.related', 'text.caption', 'text.heading', 'text.strong'],
  usage: `<Carousel label="More from this pottery" title="More from this pottery" seeAll={{ label: 'See all 24', href: '/pots' }}>
  <ProductCard name="Tide bowl" href="/pots/tide-bowl" price="£28" picture={{ src: bowl, alt: 'A shallow blue bowl' }} />
  <ProductCard name="Gull mug" href="/pots/gull-mug" price="£18" picture={{ src: mug, alt: 'A white mug with a grey rim' }} />
</Carousel>`,
  examples: [{ title: 'One at a time', code: `<Carousel label="The studio" show="one">
  <StudioPhoto name="wheel" />
  <StudioPhoto name="kiln" />
</Carousel>` }, { title: 'Records', code: `<Carousel label="Records of the year" title="Records of the year" show="covers">
  {records.map((record) => <Cover key={record.id} record={record} />)}
</Carousel>` }],
  wrong: { code: `<Carousel autoPlay interval={4000}><Offer /><Offer /><Offer /></Carousel>`, why: 'It moves while people read, and almost nobody sees the second one. Choose the message that matters.', instead: `<Hero title="Pots made in Whitby" text="Thrown, glazed and fired in one room on Pier Road." action={<Button label="See the pots" href="/pots" />} />` },
  accessibility: ['A named region holding a list, so it can be passed over in one step.', 'The arrows are buttons that say what they do: Next, 4 to 6 of 12.', 'Tab reaches the things inside, and the row moves to show what has focus.', 'The arrow keys work when the row itself has focus.'],
  motion: ['The row carries on at the speed of the finger, then settles. An arrow moves it by what is in view, less one.', 'What comes in grows a little to its full size at the edge, and what leaves shrinks. Nothing fades.', 'With reduced motion it jumps to the next ones.', 'A cover turns only because it moved. Nothing turns at rest. With reduced motion they stand flat side by side, and the middle one is larger.'],
  responsive: ['A phone shows one and a part, a tablet two and a part, a wide screen three or four and a part.', 'On a phone the arrows go, because people swipe. The count stays.'],
  performance: ['It is the browser’s own scrolling, so it stays smooth while the page works.', 'Pictures load when they are one step away.'],
  notesForAI: ['It never moves by itself. There is no setting for it, so do not add one.', 'No dots under it. The edge of the next one and the arrows say enough.', 'Everything in it has the same height.', 'If all of them matter equally, use a grid.', 'At most one on a page in an app, and two on a website.', 'covers is only for square or upright pictures of one size, between five and thirty, and not for products people compare. No reflections under them.'],
};
