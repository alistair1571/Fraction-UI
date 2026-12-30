import type { Spec } from './types.ts';

export const icon: Spec = {
  name: 'Icon', status: 'built',
  purpose: 'One symbol from the icon set, asked for by what it means and not by what it looks like.',
  useWhen: ['Helping people recognise an action or a type of thing faster than words alone.', 'Showing status beside text.'],
  avoidWhen: [
    { when: 'It can be pressed.', use: 'IconButton' },
    { when: 'It stands for a person or company.', use: 'Avatar' },
    { when: 'It fills a space above a heading.', use: 'Text' },
  ],
  variants: [
    { name: 'sm', use: 'Beside caption text.' },
    { name: 'md', use: 'In buttons and rows. The default.' },
    { name: 'lg', use: 'Empty states only.' },
  ],
  states: [
    { name: 'decorative', behaviour: 'No label: hidden from screen readers.' },
    { name: 'meaningful', behaviour: 'With a label: announced as an image.' },
    { name: 'changing name', behaviour: 'Menu and close, play and pause, add and remove, and lock and unlock keep their lines, which move to their new places. For any others the old one shrinks as it fades, and the new one grows in its place. When first drawn, nothing moves.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: 'It takes no keys. The control it is in does.',
  props: [
    { name: 'name', type: 'IconName', required: true, note: "A meaning such as 'add', 'back' or 'warning'. Unknown names are a type error." },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", note: '14, 16 or 24. Grows with the text size.' },
    { name: 'tone', type: "'default' | 'muted' | 'positive' | 'negative' | 'caution' | 'onAction'", default: "'default'", note: 'Matches the text beside it.' },
    { name: 'label', type: 'string', note: 'Only when the icon says something the text does not.' },
  ],
  tokens: ['color.caution', 'color.ink', 'color.inkMuted', 'color.negative', 'color.onAction', 'color.positive', 'size.iconLg', 'size.iconMd', 'size.iconSm'],
  usage: `<Icon name="warning" tone="caution" label="Warning" />`,
  examples: [
    { title: 'Beside text that already says it', code: `<Stack gap="tight" direction="row">
  <Icon name="lock" size="sm" tone="muted" />
  <Text kind="caption" tone="muted">Only you can see this</Text>
</Stack>` },
    { title: 'Turning into another', code: `<Icon name={playing ? 'pause' : 'play'} />` },
  ],
  wrong: { code: `<View style={{ backgroundColor: tint, borderRadius: 12 }}><Icon name="chart" /></View>`, why: 'An icon in a tinted tile above every heading is the most recognisable sign of generated design. Remove it, or show the real thing.', instead: `<Text kind="heading" level={2}>Usage this week</Text>` },
  accessibility: ['Leave label off when nearby text says the same, or it is read twice.', 'Status icons need 3:1 contrast with what is behind them.'],
  motion: ['Still, until its name changes. Then it turns with the small, quick movement, or with the bounce of a press when it was pressed.', 'With reduced motion one fades into the other.'],
  responsive: ['Grows with the system text size, so it stays matched to its text.'],
  performance: ['Only the icons listed in icons.ts are included, about 55 of them. Add one there when a new meaning is agreed.'],
  notesForAI: ['The set is Lucide, drawn thin. Never paste an SVG or use an emoji in its place.', 'If a meaning is missing, propose a new name and stop. Do not pick a near match.', 'Most headings and rows do not need an icon. Add one only if removing it would slow someone down.', 'There is nothing to turn on. Change name and it happens, in IconButton and Button too.', 'Change one icon for another only when it is the same control in another state. Never under the pointer, to decorate a hover.'],
};
