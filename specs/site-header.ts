import type { Spec } from './types.ts';

export const siteHeader: Spec = {
  name: 'SiteHeader', status: 'built', webOnly: true,
  purpose: 'The top of every page of a website: whose it is, where to go and the one thing to do.',
  useWhen: ['Every page of a public website, once.'],
  avoidWhen: [
    { when: 'It is an app that people sign in to.', use: 'Sidebar' },
    { when: 'It is a phone app.', use: 'TabBar' },
    { when: 'It is the title of a page inside an app.', use: 'PageHeader' },
  ],
  variants: [
    { name: 'links', use: 'The default. Two to five links in one line.' },
    { name: 'with a panel', use: 'When a link has items. A panel opens under it with a name and a line about each.' },
  ],
  states: [
    { name: 'at the top', behaviour: 'Sits on the page with no line, 72 high.' },
    { name: 'scrolled', behaviour: 'Stays, 56 high, on the page colour with a hairline. The main action is always in reach.' },
    { name: 'pointing', behaviour: 'One soft tile glides from link to link.' },
    { name: 'panel open', behaviour: 'The panel unrolls below the links. Going to another link changes its size and what it holds, without closing it.' },
    { name: 'this page', behaviour: 'The link of the page people are on is in the ink colour. The others are muted.' },
    { name: 'phone, open', behaviour: 'The button turns into a cross. The links fill the screen in large type, with the main action at the bottom.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'First to Skip to the content, then along the links. From an open link it goes into its panel.' }, { keys: ['Enter', 'Space'], does: 'Opens a panel or the menu.' }, { keys: ['↓', '↑'], does: 'Moves through an open panel.' }, { keys: ['Esc'], does: 'Closes it, and goes back to what opened it.' }],
  props: [
    { name: 'name', type: 'string', required: true, note: 'The name of the site. Leads to the first page.' },
    { name: 'mark', type: 'ReactNode', note: 'The logo, in place of the name. The name is still read aloud.' },
    { name: 'links', type: "{ label: string; href: string; items?: { label: string; detail: string; href: string }[] }[]", required: true, note: 'Two to five. Items open in a panel.' },
    { name: 'at', type: 'string', required: true, note: 'The address of this page, to mark its link.' },
    { name: 'action', type: 'ReactNode', note: 'One small Button.' },
    { name: 'signIn', type: 'string', note: 'The address where customers sign in. A plain link before the button.' },
  ],
  tokens: ['border.divider', 'border.focus', 'color.action', 'color.canvas', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'color.onAction', 'color.sunken', 'color.surface', 'motion.effect', 'motion.effectFast', 'motion.move', 'motion.moveFast', 'radius.button', 'radius.card', 'radius.tag', 'shadow.overlay', 'size.controlMd', 'space.block', 'space.group', 'space.inset', 'space.pair', 'space.related', 'space.tight', 'text.heading', 'text.small', 'text.strong', 'text.title'],
  usage: `<SiteHeader
  name="Tidewell"
  at="/prices"
  links={[{ label: 'How it works', href: '/how' }, { label: 'Prices', href: '/prices' }, { label: 'Stories', href: '/stories' }]}
  signIn="/sign-in"
  action={<Button label="Ask for a trial" size="sm" href="/trial" />}
/>`,
  examples: [{ title: 'With a panel', code: `<SiteHeader
  name="Tidewell"
  at="/"
  links={[
    { label: 'Made for', href: '/for', items: [
      { label: 'Cafés', detail: 'What to bake, by the hour', href: '/for/cafes' },
      { label: 'Ice cream', detail: 'How many for Saturday', href: '/for/ice-cream' },
    ] },
    { label: 'Prices', href: '/prices' },
  ]}
/>` }],
  wrong: { code: `<SiteHeader name="Tidewell" links={eightLinks} action={<><Button label="Book a demo" /><Button label="Start free" /></>} />`, why: 'Eight links and two main buttons. Nobody can tell what matters, and it breaks on a small laptop.', instead: `<SiteHeader name="Tidewell" at="/" links={threeLinks} action={<Button label="Ask for a trial" size="sm" href="/trial" />} />` },
  accessibility: ['A link to skip to the content is the first stop on the page.', 'The panel opens on press and with Enter, not only by pointing. Escape closes it and focus goes back.', 'On a phone, focus stays inside the open menu, and the page behind does not scroll.', 'The link of this page is marked for screen readers.'],
  motion: ['As the page scrolls the bar gets slimmer, tied to the scroll. It never hides and jumps back.', 'The soft tile glides between links. The panel unrolls down, and changes shape as one when people move to another link.', 'On a phone the menu opens down from the bar, and the links follow it in one step.', 'With reduced motion the panel and the menu fade.'],
  responsive: ['Under 720 the links go into a menu. The main action stays in the bar.', 'The menu’s links are at least 48 high.'],
  performance: ['The panel is in the page from the start, so search engines find every link.'],
  notesForAI: ['Two to five links, in the words people would use.', 'One main action, the same as in Hero.', 'No links to pages that do not exist yet.', 'No search box unless there is something to search.'],
};
