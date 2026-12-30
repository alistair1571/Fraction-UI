// What is in the left-hand list. Used by the build, which gives every page the finished list.
import { blocks, charts } from '../specs/sections.ts';

export type SectionId = 'docs' | 'design-system' | 'components' | 'blocks' | 'screens' | 'ai' | 'charts';
export interface NavItem { name: string; /** The page's file, without .html. */ id: string; purpose?: string; /** Its source needs a licence key. */ pro?: boolean }
export interface NavSection { id: SectionId; name: string; /** The page the section opens on. */ home: string; intro: string; soon?: boolean; groups: { name?: string; items: NavItem[] }[] }

export const guides: NavItem[] = [
  { id: 'docs-quickstart', name: 'Quickstart' }, { id: 'docs-installation', name: 'Installation' }, { id: 'docs-ai', name: 'Using with AI' }, { id: 'docs-agent-skills', name: 'Agent skills' }, { id: 'docs-theming', name: 'Theming' }, { id: 'docs-tokens', name: 'Map your design tokens' },
  { id: 'docs-api', name: 'Component API and states' }, { id: 'docs-accessibility', name: 'Accessibility' }, { id: 'docs-troubleshooting', name: 'Troubleshooting' }, { id: 'docs-changelog', name: 'Changelog' },
];
/** Beside the guides: what Pro is, and what buying it means. */
export const buying: NavItem[] = [
  { id: 'pricing', name: 'Pricing' }, { id: 'docs-pro', name: 'Fraction Pro' }, { id: 'account', name: 'Your account' }, { id: 'docs-licence', name: 'Licence and refunds' }, { id: 'docs-privacy', name: 'Privacy' },
];
export const foundations: NavItem[] = [
  { id: 'design-system', name: 'Overview' }, { id: 'design-system-colours', name: 'Colours' }, { id: 'design-system-typography', name: 'Typography' }, { id: 'design-system-corners', name: 'Corners' },
  { id: 'design-system-shadows', name: 'Shadows' }, { id: 'design-system-spacing', name: 'Spacing' }, { id: 'design-system-motion', name: 'Motion' }, { id: 'design-system-icons', name: 'Icons' },
  { id: 'design-system-focus', name: 'Focus' }, { id: 'design-system-layers', name: 'Layers' },
];

/** components comes A to Z, with the name in code beside each. */
export function sectionsFor(components: (NavItem & { code: string })[]): NavSection[] {
  const pick = (code: string): NavItem => { const c = components.find((x) => x.code === code); if (!c) throw new Error(`specs/sections.ts names ${code}, which is not built`); return { name: c.name, id: c.id, purpose: c.purpose!, ...(c.pro ? { pro: true } : {}) }; };
  const sorted = (groups: typeof blocks) => groups.map((g) => ({ name: g.name, items: g.items.map(pick) }));
  return [
    { id: 'docs', name: 'Docs', home: 'docs-quickstart', intro: '', groups: [{ items: guides }, { name: 'Fraction Pro', items: buying }] },
    { id: 'design-system', name: 'Design system', home: 'design-system', intro: 'The tokens behind every component. A brand changes their values, and never their names.', groups: [{ items: foundations }] },
    { id: 'components', name: 'Components', home: 'components', intro: 'Everything there is, A to Z. Blocks and Charts are ways in to the same components.', groups: [{ items: components.map(({ code: _, ...c }) => c) }] },
    { id: 'blocks', name: 'Blocks', home: 'blocks', intro: 'Whole parts of a page that go in as they are. Give one your own words and data, and it is finished.', groups: sorted(blocks) },
    { id: 'screens', name: 'Screens', home: 'screens', intro: 'Full screens, put together from blocks and components.', soon: true, groups: [] },
    { id: 'ai', name: 'AI', home: 'ai', intro: 'What an AI product needs: chat, agents at work, and what they are doing.', soon: true, groups: [] },
    { id: 'charts', name: 'Charts', home: 'charts', intro: 'Sorted by the question each one answers. They share one set of colours, and each can be read as a table or in words.', groups: sorted(charts) },
  ];
}
/** A chart or a block has one page, under Components. The address says which list someone came from, so that list stays open. */
export const linkTo = (item: NavItem, section: SectionId) => `${item.id}.html${section === 'blocks' || section === 'charts' ? `?in=${section}` : ''}`;
