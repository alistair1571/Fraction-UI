import type { Spec } from './types.ts';

export const photoGrid: Spec = {
  name: 'PhotoGrid', status: 'built',
  purpose: 'Sets pictures of different shapes side by side without cropping them.',
  useWhen: ['A portfolio, an album or the photographs from a visit.'],
  avoidWhen: [
    { when: 'They are pictures of one product.', use: 'ProductGallery' },
    { when: 'Each picture leads to an article.', use: 'ArticleCard' },
    { when: 'Each has a price.', use: 'ProductCard' },
    { when: 'They are files to manage.', use: 'Table' },
  ],
  variants: [
    { name: 'rows', use: 'The default. Every row is full and one height, and each picture keeps its shape. Read from left to right.' },
    { name: 'a few', use: 'Two to five pictures and a number for the rest, such as the photographs in a message.' },
  ],
  states: [
    { name: 'default', behaviour: 'Rows of about the same height with small gaps and the corners of a card.' },
    { name: 'pointing', behaviour: 'The picture comes a little closer inside its frame, and its caption shows along the bottom edge.' },
    { name: 'opened', behaviour: 'The picture grows from its place into a Lightbox, and goes back to the same place.' },
    { name: 'more', behaviour: 'With most. The last one is darkened and says +12. It opens the Lightbox there.' },
    { name: 'choosing', behaviour: 'With onChoose. A tick in the corner of each. Dragging across chooses several.' },
    { name: 'loading', behaviour: 'Each place is held at its true shape in grey, so nothing jumps.' },
    { name: 'could not load', behaviour: 'The place stays, with the description in words.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { page: 'With no pictures it draws nothing. Put an EmptyState in its place.' },
    error: { state: 'could not load' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Goes from picture to picture, in reading order.' }, { keys: ['Enter'], does: 'Opens it.' }, { keys: ['Space'], does: 'Chooses it, with onChoose.' }],
  props: [
    { name: 'label', type: 'string', required: true, note: 'What they are of: The Mill Lane kitchen.' },
    { name: 'pictures', type: '{ id: string; src: string; alt: string; width: number; height: number; caption?: string }[]', required: true, note: 'width and height are those of the file. They keep each place before it loads.' },
    { name: 'most', type: 'number', note: 'How many to show. The rest are behind the last one.' },
    { name: 'opens', type: 'boolean', default: 'true', note: 'Off when looking closer adds nothing.' },
    { name: 'chosen', type: 'string[]', note: 'With onChoose.' },
    { name: 'onChoose', type: '(ids: string[]) => void', note: 'Lets people choose some, to send or delete.' },
  ],
  tokens: ['border.focus', 'color.canvas', 'color.focus', 'color.ink', 'color.inkMuted', 'color.sunken', 'motion.effect', 'motion.effectFast', 'motion.moveFast', 'motion.moveSlow', 'motion.touch', 'radius.card', 'space.group', 'space.related', 'space.tight', 'text.caption', 'text.heading'],
  usage: `<PhotoGrid label="The Mill Lane kitchen" pictures={photos} />`,
  examples: [
    { title: 'A few, in a message', code: `<PhotoGrid label="Photographs from Tuesday" pictures={photos} most={4} />` },
    { title: 'Choosing some to send', code: `<PhotoGrid label="Your photographs" pictures={photos} chosen={chosen} onChoose={setChosen} />` },
  ],
  wrong: { code: `<PhotoGrid pictures={photos.map((p) => ({ ...p, width: 1, height: 1, alt: 'image' }))} />`, why: 'False sizes make the page jump, and image tells nobody what is in it.', instead: `<PhotoGrid label="The Mill Lane kitchen" pictures={photos} />` },
  accessibility: ['A list of buttons, each named by the description of its picture.', 'The order on the screen is the order in the list.', 'The caption also shows on focus, and stays on a touch screen.'],
  motion: ['A picture opens from its own place and shape, and the grid keeps a gap for it until it is back.', 'Taking one away slides the others into their new rows.', 'With reduced motion it fades instead.'],
  responsive: ['The rows are worked out from the width: about 220 high on a wide screen and 140 on a phone. A phone shows two or three in a row.'],
  performance: ['Give each picture in two or three sizes. Only those nearly in view are loaded.', 'The rows are worked out from the sizes you pass, before any picture arrives.'],
  notesForAI: ['Always pass the real width and height.', 'Write what is in the picture: Oak shelves over a stone sink. Not photo 3.', 'Do not put words over the pictures yourself.', 'Do not mix pictures with cards or figures.'],
};
