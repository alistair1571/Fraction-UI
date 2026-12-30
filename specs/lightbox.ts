import type { Spec } from './types.ts';

export const lightbox: Spec = {
  name: 'Lightbox', status: 'built',
  purpose: 'Shows one picture as large as the screen allows, with the others a swipe away.',
  useWhen: ['The detail in a picture matters: a crack, a grain, a drawing.', 'A picture you place yourself. Photo Grid and Product Gallery open it on their own.'],
  avoidWhen: [
    { when: 'It is a document with pages.', use: 'DocumentViewer' },
    { when: 'It is a film.', use: 'VideoPlayer' },
    { when: 'It asks something.', use: 'Dialog' },
  ],
  variants: [
    { name: 'one', use: 'A single picture. No arrows and no count.' },
    { name: 'several', use: 'Arrows, a count and a row of small pictures.' },
  ],
  states: [
    { name: 'opening', behaviour: 'The picture grows from where it was pressed, and the page behind goes dark.' },
    { name: 'default', behaviour: 'The whole picture, its caption under it, and a cross at the top right. The page is nearly black in light and dark, because pictures look truer on it.' },
    { name: 'closer', behaviour: 'A double press, a pinch or the plus key goes to the full size of the file at that point. Dragging moves it.' },
    { name: 'next', behaviour: 'Swipe, press an arrow or use the arrow keys. The row of small pictures follows.' },
    { name: 'left alone', behaviour: 'After three seconds with no movement the controls fade. Any movement or key brings them back.' },
    { name: 'closing', behaviour: 'Escape, the cross, or pulling the picture down. It goes back to its place.' },
    { name: 'loading', behaviour: 'The small picture is stretched and soft until the large one is ready.' },
    { name: 'could not load', behaviour: 'The description in words, with Try again.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { never: 'It opens on a picture.' },
    error: { state: 'could not load' },
  },
  keyboard: [{ keys: ['←', '→'], does: 'The one before and the next.' }, { keys: ['+', '−'], does: 'Closer and further.' }, { keys: ['Esc'], does: 'Closes it. Focus goes back to the picture.' }],
  props: [
    { name: 'pictures', type: '{ id: string; src: string; alt: string; width: number; height: number; caption?: string; large?: string }[]', required: true, note: 'large is the full-size file. src is what the page already shows.' },
    { name: 'open', type: 'string | null', required: true, note: 'The id of the one shown. null is closed.' },
    { name: 'onOpen', type: '(id: string | null) => void', required: true, note: 'Moved to another, or closed.' },
    { name: 'actions', type: '{ label: string; icon: IconName; onPress: (id: string) => void }[]', note: 'One or two, such as Download. Never like or follow.' },
  ],
  tokens: ['border.focus', 'color.canvas', 'color.focus', 'color.ink', 'color.inkMuted', 'color.sunken', 'motion.effect', 'motion.effectFast', 'motion.effectSlow', 'motion.moveFast', 'motion.touch', 'radius.tag', 'size.controlLg', 'space.group', 'space.inset', 'space.pair', 'space.tight', 'text.caption', 'text.small'],
  usage: `<Lightbox pictures={photos} open={open} onOpen={setOpen} />`,
  examples: [{ title: 'With a download', code: `<Lightbox
  pictures={photos}
  open={open}
  onOpen={setOpen}
  actions={[{ label: 'Download', icon: 'download', onPress: download }]}
/>` }],
  wrong: { code: `<Dialog open={open} onClose={close} title="Image"><img src={src} /></Dialog>`, why: 'A picture in a box with a title and buttons. It is barely larger than before.', instead: `<Lightbox pictures={photos} open={open} onOpen={setOpen} />` },
  accessibility: ['A dialog named by the description of the picture. Moving on reads the next one and its number.', 'Focus goes in, stays in, and returns to the picture that was opened.', 'Everything a finger can do has a key: the arrows, plus and minus, Escape.', 'The controls never fade while one of them has focus, or for a screen reader.'],
  motion: ['It opens from the exact place and shape on the page, and closes to where that picture is now.', 'Pulling down moves the picture with the finger while the dark thins, so people see that letting go will close it.', 'Going closer keeps the point under the finger still.', 'With reduced motion it fades in and out.'],
  responsive: ['A phone has no arrows and no row of small pictures. It turns with the phone.', 'The controls keep clear of the notch and the bar at the bottom.'],
  performance: ['The large file is only fetched when it is opened, and then the next one.', 'Only three pictures are ever kept on the screen.'],
  notesForAI: ['Photo Grid and Product Gallery have it already. Do not add a second.', 'Pass large only if it is sharper than src.', 'Never open it by itself when a page loads.', 'It is not for text. Text in a picture cannot be read aloud or made larger.'],
};
