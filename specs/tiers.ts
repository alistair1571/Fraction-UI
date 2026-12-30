/**
 * What is free and what is Pro, and what Pro costs. Everything follows from this file: the registry, the command line tool, the MCP server, the pages and the public repository.
 * A free component may never use a Pro one: a test checks. Once something has been free it is under the MIT licence for good, so move things out of Pro, and never in.
 */
export const pro = [
  // Whole parts of a page
  'LogoRow', 'FeatureSection', 'FiguresRow', 'Testimonial', 'PricingTable', 'ComparisonTable', 'ContactForm', 'NewsletterForm',
  'AppShell', 'Sidebar', 'DataTable', 'SplitView', 'StepForm', 'SettingsPage', 'SaveBar', 'OnboardingChecklist', 'UpgradePrompt',
  'TeamMembers', 'PlanSwitcher', 'ApiKeys', 'ShareAccess', 'Comments', 'ReferralCard', 'Schedule', 'Board', 'ProductGallery', 'Basket', 'PaymentFlow',
  // Charts beyond the everyday six
  'ActivityRings', 'ActivityHeatmap', 'Treemap', 'WaffleChart', 'SlopeChart', 'RadarChart', 'Beeswarm', 'Ridgeline', 'Streamgraph', 'Sunburst', 'SankeyFlow', 'ChordDiagram', 'RaceBarChart', 'BranchGraph',
  // Talking, media and shops
  'ChatThread', 'RichTextEditor', 'VoiceRecorder', 'ShareSheet', 'LinkUnfurl', 'SocialProofToast', 'ImageCompare', 'BookingPill', 'NowPlaying', 'SignaturePad', 'ColorPicker', 'VideoPlayer', 'MapView', 'DocumentViewer',
  // Tools for power users, and for showing how software works
  'CommandMenu', 'ResizablePanels', 'ReorderableList', 'JsonViewer', 'ToneTuner', 'ShortcutRecorder', 'ControlCenter', 'Diagram', 'EventStream', 'TraceView', 'ServerRack', 'VectorSearch', 'SpeculativeDecoding', 'Terminal', 'KeycapKeyboard',
  // Showpieces
  'Backdrop', 'PlayfulTitle', 'CardStack', 'Moodboard', 'ImageTrail', 'Peel', 'Ticket',
];
export const isPro = (name: string) => pro.includes(name);

/** The larger jobs that come with Pro. The main skill, the audit and the stress test are free. */
export const proJobs = ['page', 'brand', 'move', 'motion', 'responsive', 'access'];

export type PlanId = 'yearly' | 'lifetime' | 'team' | 'team-yearly';
/** In cents, in US dollars. */
export const plans: Record<PlanId, { name: string; amount: number; every?: 'year'; seats: number; about: string }> = {
  yearly: { name: 'Fraction Pro, yearly', amount: 14900, every: 'year', seats: 1, about: 'Every Pro component and skill for one person, while the plan is active' },
  lifetime: { name: 'Fraction Pro, lifetime', amount: 24900, seats: 1, about: 'Every Pro component and skill for one person, and every later release' },
  team: { name: 'Fraction Pro for teams, lifetime', amount: 79900, seats: 10, about: 'Every Pro component and skill for up to 10 people, and every later release' },
  'team-yearly': { name: 'Fraction Pro for teams, yearly', amount: 44900, every: 'year', seats: 10, about: 'Every Pro component and skill for up to 10 people, while the plan is active' },
};
export const currency = 'usd';
/** Turn this on once Stripe, the email and the seller's details are ready: see notes/LAUNCH.md. Until then the pricing page says that buying opens soon, and the server takes no orders. */
export const open: boolean = false;
