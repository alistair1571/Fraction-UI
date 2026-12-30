/** Every component that has a spec, in build order. 1 to 3 are the first 30. A spec may point to one that is not written yet. */
export const map = {
  1: ['Text', 'Stack', 'Icon', 'Link', 'ListRow', 'Button', 'IconButton', 'Card', 'FormField', 'Input'],
  2: ['Select', 'Checkbox', 'RadioGroup', 'Switch', 'SegmentedControl', 'ChipGroup', 'DatePicker', 'Avatar', 'Badge'],
  3: ['Menu', 'Dialog', 'Sheet', 'Accordion', 'Tabs', 'Tooltip', 'EmptyState', 'Alert', 'Toast', 'Progress', 'Skeleton'],
  4: ['Popover', 'ButtonGroup', 'SplitButton', 'CopyButton', 'HoverCard', 'AvatarGroup', 'StatusDot', 'Kbd', 'ScrollArea', 'ExpandableText', 'CountBadge'],
  5: ['Combobox', 'TagInput', 'NumberField', 'Slider', 'Calendar', 'DateRangePicker', 'TimePicker', 'FileDropzone', 'AvatarUpload', 'PasswordStrength', 'InlineEdit', 'AddressFinder', 'SignInForm'],
  6: ['Breadcrumb', 'Pagination', 'Stepper', 'TableOfContents', 'FilterToolbar', 'AnnouncementBar', 'CookieConsent', 'OnboardingChecklist', 'UpgradePrompt', 'TabBar', 'Sidebar', 'PageHeader', 'CommandMenu', 'NotificationList', 'ErrorPage'],
  7: ['Table', 'TreeView', 'Timeline', 'ReorderableList', 'ResizablePanels', 'MetricCard', 'CodeBlock', 'JsonViewer', 'DetailsList', 'Schedule', 'Board'],
  8: ['LineChart', 'BarChart', 'Sparkline', 'DonutChart', 'SplitBar', 'Gauge', 'ActivityRings', 'ActivityHeatmap', 'Treemap', 'WaffleChart'],
  9: ['SiteHeader', 'SiteFooter', 'Hero', 'FeatureSection', 'LogoRow', 'Testimonial', 'FiguresRow', 'PricingTable', 'ComparisonTable', 'CallToAction', 'ContactForm', 'NewsletterForm', 'ArticleText', 'ArticleCard'],
  10: ['SlopeChart', 'RadarChart', 'Beeswarm', 'Ridgeline', 'Streamgraph', 'Sunburst', 'SankeyFlow', 'ChordDiagram', 'RaceBarChart', 'BranchGraph'],
  11: ['ChatThread', 'PromptBox', 'EmojiPicker', 'Reactions', 'Comments', 'ShareAccess', 'ShareSheet', 'LinkUnfurl', 'RichTextEditor', 'VoiceRecorder', 'Rating', 'ReferralCard', 'SocialProofToast'],
  12: ['Carousel', 'PhotoGrid', 'Lightbox', 'ProductGallery', 'ImageCompare', 'ProductCard', 'Basket', 'PaymentFlow', 'BookingPill', 'Countdown', 'NowPlaying', 'SignaturePad', 'ColorPicker', 'VideoPlayer', 'MapView', 'DocumentViewer'],
  13: ['FeedbackButton', 'SelectionBar', 'PullToRefresh'],
  14: ['ToneTuner', 'ShortcutRecorder', 'ControlCenter'],
  15: ['Diagram', 'EventStream', 'TraceView', 'ServerRack', 'VectorSearch', 'SpeculativeDecoding', 'Terminal', 'KeycapKeyboard'],
  16: ['Backdrop', 'PlayfulTitle', 'CardStack', 'Moodboard', 'ImageTrail', 'Peel', 'Ticket', 'Spoiler'],
  17: ['AppShell', 'SettingsPage', 'SaveBar', 'DataTable', 'StepForm', 'SplitView', 'TeamMembers', 'PlanSwitcher', 'ApiKeys'],
} as const;
export const coreNames: string[] = Object.values(map).flat();
