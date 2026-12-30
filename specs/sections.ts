/**
 * Which components are also blocks or charts, and the question each group answers. Everything stays in Components too: these are other ways in to the same page.
 * A block is a whole part of a page that can go in as it is. A chart draws figures. Put a new component here if it is either.
 */
export interface Sorted { name: string; items: string[] }

export const blocks: Sorted[] = [
  { name: 'Websites', items: ['SiteHeader', 'Hero', 'LogoRow', 'FeatureSection', 'FiguresRow', 'Testimonial', 'PricingTable', 'ComparisonTable', 'CallToAction', 'ContactForm', 'NewsletterForm', 'SiteFooter'] },
  { name: 'Apps', items: ['AppShell', 'Sidebar', 'PageHeader', 'DataTable', 'FilterToolbar', 'SplitView', 'StepForm', 'SettingsPage', 'SaveBar', 'NotificationList', 'OnboardingChecklist', 'UpgradePrompt', 'CookieConsent', 'ErrorPage'] },
  { name: 'Accounts and people', items: ['SignInForm', 'TeamMembers', 'PlanSwitcher', 'ApiKeys', 'ShareAccess', 'Comments', 'ReferralCard'] },
  { name: 'Planning', items: ['Schedule', 'Board'] },
  { name: 'Shops', items: ['ProductGallery', 'Basket', 'PaymentFlow'] },
];

export const charts: Sorted[] = [
  { name: 'Over time', items: ['LineChart', 'Sparkline', 'Streamgraph', 'RaceBarChart', 'ActivityHeatmap'] },
  { name: 'Side by side', items: ['BarChart', 'SlopeChart', 'RadarChart'] },
  { name: 'Parts of a whole', items: ['DonutChart', 'SplitBar', 'Treemap', 'WaffleChart', 'Sunburst'] },
  { name: 'Towards a target', items: ['Gauge', 'ActivityRings'] },
  { name: 'How things are spread', items: ['Beeswarm', 'Ridgeline'] },
  { name: 'What goes where', items: ['SankeyFlow', 'ChordDiagram'] },
];

/** Built already, and what the AI section will be made from. */
export const forAi = ['ChatThread', 'PromptBox', 'EventStream', 'TraceView', 'VectorSearch', 'SpeculativeDecoding', 'VoiceRecorder', 'Terminal'];
