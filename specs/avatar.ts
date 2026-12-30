import type { Spec } from './types.ts';

export const avatar: Spec = {
  name: 'Avatar', status: 'built',
  purpose: 'Stands for a person or an organisation beside their name.',
  useWhen: ['At the start of a ListRow about a person or company.', 'Showing who did something.'],
  avoidWhen: [
    { when: 'It stands for a thing or an action, not someone.', use: 'Icon' },
    { when: 'It is several people on one thing.', use: 'AvatarGroup' },
    { when: 'It opens a menu or a profile by itself.', use: 'IconButton' },
  ],
  variants: [
    { name: 'person', use: 'A circle.' },
    { name: 'organisation', use: 'A rounded square, with the logo kept whole.' },
  ],
  states: [
    { name: 'picture', behaviour: 'Fills the shape, with a hairline edge so pale pictures do not dissolve.' },
    { name: 'initials', behaviour: 'With no picture, or if it fails to load. Two letters on the sunken colour, or one at sm.' },
    { name: 'loading', behaviour: 'Shows the initials until the picture arrives.' },
  ],
  required: {
    loading: { state: 'loading' },
    empty: { state: 'initials' },
    error: { state: 'initials' },
  },
  keyboard: 'It takes no keys. Nothing in it can be pressed.',
  props: [
    { name: 'name', type: 'string', required: true, note: 'Their full name. Makes the initials.' },
    { name: 'src', type: 'string', note: 'A picture they chose or agreed to.' },
    { name: 'kind', type: "'person' | 'organisation'", default: "'person'", note: 'Sets the shape.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", note: '24, 32 or 40. md in a ListRow.' },
    { name: 'announce', type: 'boolean', default: 'false', note: 'Reads the name aloud. Only when the name is not written beside it.' },
  ],
  tokens: ['border.card', 'color.ink', 'color.line', 'color.sunken', 'color.surface', 'radius.button', 'radius.tag', 'size.iconLg', 'text.micro', 'text.strong', 'motion.effect'],
  usage: `<ListRow leading={<Avatar name="Ada Marlow" src={photo} />} title="Ada Marlow" detail="Owner" href="/people/ada" />`,
  examples: [
    { title: 'A company', code: `<ListRow
  leading={<Avatar name="Pier Studio" kind="organisation" src={logo} />}
  title="Pier Studio"
  value="£480.00"
  href="/clients/pier"
/>` },
  ],
  wrong: { code: `<Avatar name="Sarah Chen" src="https://example.com/stock-photo.jpg" />
<Text>“This changed how we work.”</Text>`, why: 'An invented person with a stock face. It is the clearest sign that nobody real is behind the page.', instead: `<Avatar name="Ada Marlow" announce />` },
  accessibility: ['Hidden from screen readers by default, because the name is beside it.', 'Initials meet 4.5:1 contrast.'],
  motion: ['The picture fades in over the initials.'],
  responsive: ['Same size at every width. It grows with text size, as icons do.'],
  performance: ['Ask for pictures at twice the shown size, not the original.', 'On web, pictures lower down the page load when they come near.'],
  notesForAI: ['No colours made from the name. Every set of initials has the same quiet fill.', 'Never invent people or use stock faces. With no picture, initials are right.', 'All rows in a list have one, or none do.', 'No overlapping stacks of faces to suggest popularity.'],
};
