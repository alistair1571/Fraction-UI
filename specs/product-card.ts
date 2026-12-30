import type { Spec } from './types.ts';

export const productCard: Spec = {
  name: 'ProductCard', status: 'built',
  purpose: 'One product in a list, with its picture, its name and what it costs.',
  useWhen: ['A shop’s lists, search and more like this.'],
  avoidWhen: [
    { when: 'It is a plan paid by the month.', use: 'PricingTable' },
    { when: 'It is an article or a project.', use: 'ArticleCard' },
    { when: 'It is already in the basket.', use: 'Basket' },
    { when: 'Trade buyers order many by number.', use: 'Table' },
  ],
  variants: [
    { name: 'default', use: 'The picture, then the name and the price under it. No frame.' },
    { name: 'with Add', use: 'With onAdd. For things people buy without opening, such as bread.' },
    { name: 'in a line', use: 'With line. A small picture at the left, for search and long lists.' },
  ],
  states: [
    { name: 'default', behaviour: 'The picture on a light grey ground with the corners of a card. The name and the price sit under it in the same size.' },
    { name: 'pointing', behaviour: 'Crosses over to the second picture if there is one, or comes a little closer.' },
    { name: 'in colours', behaviour: 'With colours. Small dots under the price. Pointing at one shows that colour in the picture.' },
    { name: 'added', behaviour: 'Add opens into minus, 1 and plus in the same place, as in Number Field.' },
    { name: 'goes to the basket', behaviour: 'With basket. A small copy of the picture leaves the card, arcs to the basket and goes in. If the basket is out of sight, or in an app, nothing flies and a Toast says that it was added.' },
    { name: 'reduced', behaviour: 'The new price, then the old one crossed out and muted. Read aloud as now and was.' },
    { name: 'sold out', behaviour: 'The picture is muted and Sold out takes the place of the price. It can still be opened.' },
    { name: 'loading', behaviour: 'A Skeleton of the same shape.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { state: 'sold out' },
    error: { page: 'Return false from onAdd, and say why beside it.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'The product, then its colours, then Add.' }, { keys: ['Enter'], does: 'Opens the product, or presses Add.' }],
  props: [
    { name: 'name', type: 'string', required: true, note: 'As it is on its own page.' },
    { name: 'href', type: 'string', required: true, note: 'Its page. The whole card leads there, except Add and the colours.' },
    { name: 'price', type: 'string', required: true, note: 'With its unit: £18, or £4.20 a loaf. From £18 if it changes with the size.' },
    { name: 'picture', type: '{ src: string; alt: string; second?: string }', required: true, note: 'second shows on pointing: in use, or from the back.' },
    { name: 'was', type: 'string', note: 'The price before. Only if it was really sold at that, for a month at least.' },
    { name: 'detail', type: 'string', note: 'One fact that helps to choose: Holds 300 ml.' },
    { name: 'rating', type: '{ value: number; count: number }', note: 'Drawn as Rating does. Nothing under five reviews.' },
    { name: 'colours', type: '{ name: string; swatch: string; picture?: string }[]', note: 'swatch is the colour of the product itself. More than five are counted: +3.' },
    { name: 'count', type: 'number', default: '0', note: 'How many are in the basket. With onAdd.' },
    { name: 'onAdd', type: '(count: number) => Promise<boolean | void> | void', note: 'Gets the new number. Return false if it was not saved.' },
    { name: 'basket', type: 'string', note: 'The id of the basket button on the page. With onAdd.' },
    { name: 'soldOut', type: 'boolean', default: 'false', note: 'Cannot be bought now.' },
    { name: 'line', type: 'boolean', default: 'false', note: 'In one row.' },
    { name: 'level', type: '2 | 3 | 4', default: '3', note: 'Heading level of the name.' },
    { name: 'loading', type: 'boolean', default: 'false', note: 'Before it is there.' },
  ],
  tokens: ['border.control', 'border.focus', 'color.focus', 'color.ink', 'color.inkMuted', 'color.sunken', 'motion.effect', 'motion.effectFast', 'motion.moveSlow', 'motion.touch', 'radius.button', 'radius.card', 'shadow.overlay', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.caption', 'text.small', 'text.strong'],
  usage: `<ProductCard
  name="Gull mug"
  href="/pots/gull-mug"
  price="£18"
  detail="Holds 300 ml"
  picture={{ src: mug, alt: 'A white mug with a grey rim', second: mugInHand }}
/>`,
  examples: [
    { title: 'Bought from the list', code: `<ProductCard
  name="Sourdough"
  href="/bread/sourdough"
  price="£4.20 a loaf"
  picture={{ src: loaf, alt: 'A round loaf, cut in half' }}
  count={count}
  onAdd={setCount}
/>` },
    { title: 'Reduced', code: `<ProductCard name="Tide bowl" href="/pots/tide-bowl" price="£21" was="£28" picture={{ src: bowl, alt: 'A shallow blue bowl' }} />` },
    { title: 'It travels to the basket', code: `<ProductCard
  name="Gull mug"
  href="/pots/gull-mug"
  price="£18"
  picture={{ src: mug, alt: 'A white mug with a grey rim' }}
  count={count}
  onAdd={setCount}
  basket="site-basket"
/>` },
  ],
  wrong: { code: `<ProductCard name="Gull Mug!" price="£18" was="£60" badge="🔥 ONLY 2 LEFT" />`, why: 'A false old price and pressure. Both are against the law in the UK if they are not true, and people stop trusting the rest.', instead: `<ProductCard name="Gull mug" href="/pots/gull-mug" price="£18" picture={{ src: mug, alt: 'A white mug with a grey rim' }} />` },
  accessibility: ['One link, named by the product and its price. Add and the colours are buttons beside it, not inside it.', 'A reduced price is read as now £21, was £28.', 'Each colour is named in words.'],
  motion: ['The second picture crosses over while both come slightly closer.', 'Add opens sideways into the amount, and the number rolls.', 'Opening the product carries its picture to the large place on the next page, where the browser can.', 'With reduced motion the pictures change at once.', 'With basket, the picture takes under half a second to get there, the next one can be added meanwhile, and the basket gives a little as it lands. With reduced motion only the count changes.'],
  responsive: ['Two in a row on a phone, three on a tablet, four on a wide screen.', 'On a phone there is no pointing, so the second picture does not show and Add is always there.'],
  performance: ['The second picture is loaded when the pointer comes near.', 'The first four are loaded at once, and the rest as they come into view.'],
  notesForAI: ['Every picture in a list has the same shape and ground.', 'No New, Hot or Best seller on the picture. If something helps to choose, write it in detail.', 'Never pass was without a real earlier price.', 'Do not say how few are left, unless it is true and it changes what people do.', 'The price is text, never a button.', 'basket may be used all through a shop. It explains something, so it is not a showpiece. The basket button needs its own count in words for screen readers.'],
};
