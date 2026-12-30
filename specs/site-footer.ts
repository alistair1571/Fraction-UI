import type { Spec } from './types.ts';

export const siteFooter: Spec = {
  name: 'SiteFooter', status: 'built', webOnly: true,
  purpose: 'The end of every page: the rest of the links, how to reach people, and what the law asks for.',
  useWhen: ['Every page of a public website, once, last.'],
  avoidWhen: [
    { when: 'It is an app that people sign in to.', use: 'Sidebar' },
    { when: 'It is the last ask on a page.', use: 'CallToAction' },
  ],
  variants: [
    { name: 'one line', use: 'The default, for a small site. The name, up to five links and the legal line.' },
    { name: 'columns', use: 'With groups. Two to four columns of links, for a site with many pages.' },
  ],
  states: [
    { name: 'default', behaviour: 'On the page colour under one hairline. The headings are small and in the ink colour, and the links are muted.' },
    { name: 'pointing', behaviour: 'The link turns to ink with a line under it.' },
  ],
  required: {
    loading: { never: 'It shows at once what it is given, and fetches nothing.' },
    empty: { never: 'It always has something in it. With nothing to show, leave it out.' },
    error: { never: 'Nothing in it can fail.' },
  },
  keyboard: [{ keys: ['Tab'], does: 'Moves through the links, a column at a time.' }],
  props: [
    { name: 'name', type: 'string', required: true, note: 'The name of the site.' },
    { name: 'links', type: '{ label: string; href: string }[]', note: 'Up to five, in one line.' },
    { name: 'groups', type: '{ label: string; links: { label: string; href: string }[] }[]', note: 'Two to four columns, in place of links.' },
    { name: 'contact', type: '{ label: string; href: string }[]', note: 'A real address, phone number or email. Each can be pressed.' },
    { name: 'legal', type: 'string', note: 'Who owns the site, with a company number if there is one.' },
    { name: 'legalLinks', type: '{ label: string; href: string }[]', note: 'Privacy, Cookies and Terms.' },
    { name: 'children', type: 'ReactNode', note: 'A NewsletterForm, or a control for light and dark.' },
  ],
  tokens: ['border.divider', 'border.focus', 'color.focus', 'color.ink', 'color.inkMuted', 'color.line', 'motion.effectFast', 'motion.moveFast', 'radius.tag', 'space.block', 'space.group', 'space.inset', 'space.related', 'space.section', 'space.tight', 'text.caption', 'text.heading', 'text.small', 'text.strong'],
  usage: `<SiteFooter
  name="Tidewell"
  groups={[
    { label: 'Product', links: [{ label: 'How it works', href: '/how' }, { label: 'Prices', href: '/prices' }] },
    { label: 'Help', links: [{ label: 'Questions', href: '/questions' }, { label: 'What is new', href: '/news' }] },
  ]}
  contact={[{ label: 'hello@tidewell.example', href: 'mailto:hello@tidewell.example' }]}
  legal="Tidewell Ltd, company 01234567"
  legalLinks={[{ label: 'Privacy', href: '/privacy' }]}
/>`,
  examples: [{ title: 'A small site', code: `<SiteFooter
  name="Quill’s"
  links={[{ label: 'Menu', href: '/menu' }, { label: 'Find us', href: '/find-us' }]}
  legal="Quill’s Bakery, Whitby"
/>` }],
  wrong: { code: `<SiteFooter name="Tidewell" groups={sixColumns} />`, why: 'Six columns, most of them links to pages with nothing in them. It is there to look like a bigger company.', instead: `<SiteFooter name="Tidewell" links={fourLinks} legal="Tidewell Ltd, company 01234567" />` },
  accessibility: ['Each group is a named list of links.', 'Links are at least 24 high on a desktop and 44 on a phone.'],
  motion: ['Lines draw under links from the start of the word. Nothing else moves.'],
  responsive: ['Columns become two side by side on a phone, never one long list.', 'The legal line wraps under the links.'],
  performance: ['Plain links, with no script.'],
  notesForAI: ['Only pages that exist.', 'No row of social icons unless someone gave you the addresses, and then in words.', 'The company name and number come from the owner. Leave them out rather than guess.', 'No slogan. The page has already made its point.'],
};
