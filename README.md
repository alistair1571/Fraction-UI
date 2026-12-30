<p align="center">
  <a href="https://fractionui.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-dark.png">
      <img alt="Fraction: the design system AI agents build with" src=".github/assets/banner-light.png">
    </picture>
  </a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/github/license/alistair1571/Fraction-UI?style=flat-square&color=000"></a>
  <a href="https://github.com/alistair1571/Fraction-UI/actions/workflows/ci.yml"><img alt="Checks" src="https://img.shields.io/github/actions/workflow/status/alistair1571/Fraction-UI/ci.yml?style=flat-square&label=checks"></a>
  <a href="https://fractionui.com/components"><img alt="Components" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Ffractionui.com%2Fcounts.json&query=components&label=components&style=flat-square&color=000"></a>
  <a href="https://fractionui.com/r/registry.json"><img alt="shadcn registry" src="https://img.shields.io/badge/shadcn-registry-000?style=flat-square"></a>
  <img alt="React 19 and React Native" src="https://img.shields.io/badge/React_19-and_React_Native-000?style=flat-square">
</p>

<p align="center">
  <a href="https://fractionui.com/docs-quickstart">Quickstart</a> ·
  <a href="https://fractionui.com/components">Components</a> ·
  <a href="https://fractionui.com/design-system">Design system</a> ·
  <a href="https://fractionui.com/docs-ai">Using with AI</a> ·
  <a href="https://fractionui.com/pricing">Pricing</a> ·
  <a href="https://fractionui.com/docs-changelog">Changelog</a>
</p>

Ask an agent for ten screens and you get ten buttons. Fraction gives it one set of parts and the rules for using them, so the tenth screen matches the first.

<!-- counts:start -->
**96 free components for React**, 90 of them for React Native too, with 10 whole parts of a page and 6 charts among them. [Fraction Pro](https://fractionui.com/pricing) adds 78 more.
<!-- counts:end -->

- **The source lands in your project.** No package to depend on, and Tailwind is not needed.
- **Every component has a written spec:** when to use it, when not to, its states, keys, movement and what it does on a phone.
- **Agents look things up.** An MCP server, skills and `llms.txt` mean they read the real props and do not guess.
- **Your brand is one JSON file.** Give it a colour and a font. It works out the rest, light and dark, and checks that it can be read.
- **The rules are checked by a script.** It finds stray colours, sizes and other UI kits in your code, then opens the page and measures it.

<table>
<tr>
<td width="50%" align="center"><a href="https://fractionui.com/data-table"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/showcase/data-table-dark.webp"><img alt="Data Table" src=".github/assets/showcase/data-table-light.webp"></picture></a><br><b>Data Table</b> (Pro)</td>
<td width="50%" align="center"><a href="https://fractionui.com/line-chart"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/showcase/line-chart-dark.webp"><img alt="Line Chart" src=".github/assets/showcase/line-chart-light.webp"></picture></a><br><b>Line Chart</b></td>
</tr>
<tr>
<td width="50%" align="center"><a href="https://fractionui.com/chat-thread"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/showcase/chat-thread-dark.webp"><img alt="Chat Thread" src=".github/assets/showcase/chat-thread-light.webp"></picture></a><br><b>Chat Thread</b> (Pro)</td>
<td width="50%" align="center"><a href="https://fractionui.com/calendar"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/showcase/calendar-dark.webp"><img alt="Calendar" src=".github/assets/showcase/calendar-light.webp"></picture></a><br><b>Calendar</b></td>
</tr>
<tr>
<td width="50%" align="center"><a href="https://fractionui.com/api-keys"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/showcase/api-keys-dark.webp"><img alt="API Keys" src=".github/assets/showcase/api-keys-light.webp"></picture></a><br><b>API Keys</b> (Pro)</td>
<td width="50%" align="center"><a href="https://fractionui.com/sankey-flow"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/showcase/sankey-flow-dark.webp"><img alt="Sankey Flow" src=".github/assets/showcase/sankey-flow-light.webp"></picture></a><br><b>Sankey Flow</b> (Pro)</td>
</tr>
<tr>
<td width="50%" align="center"><a href="https://fractionui.com/timeline"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/showcase/timeline-dark.webp"><img alt="Timeline" src=".github/assets/showcase/timeline-light.webp"></picture></a><br><b>Timeline</b></td>
<td width="50%" align="center"><a href="https://fractionui.com/pricing-table"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/showcase/pricing-table-dark.webp"><img alt="Pricing Table" src=".github/assets/showcase/pricing-table-light.webp"></picture></a><br><b>Pricing Table</b> (Pro)</td>
</tr>
</table>

## Contents

[Install](#install) · [Use it](#use-it) · [Put your brand on](#put-your-brand-on) · [Working with agents](#working-with-agents) · [Components](#components) · [Free and Pro](#free-and-pro) · [If something goes wrong](#if-something-goes-wrong) · [What is in here](#what-is-in-here) · [Contributing](#contributing) · [Credits](#credits) · [Licence](#licence)

## Install

You need React 19, or React Native with `react-native-svg`. The command needs Node 20 or later.

**Set a project up.** Run this in the folder with `package.json`. It copies in Text, Stack and Button with the theme and fonts, writes the rules your agents read, and connects Claude Code, Cursor and Codex:

```bash
npx -y https://fractionui.com/cli/0.1.0 init .
```

**Or add one component** with the shadcn command. It needs no `components.json`:

```bash
npx shadcn@latest add https://fractionui.com/r/badge.json
```

For React Native, add `-native` to the name: `badge-native.json`.

**Or copy it by hand.** Every [component page](https://fractionui.com/components) has a Copy button with all its files.

Then, once in each project:

1. Put `data-theme="vellum"` on the `html` element. `vellum` is the name of the style.
2. Wrap the app in `DesignSystem`, and give it your router so links do not reload the page.

```tsx
import { DesignSystem } from '@/components/ds';

<DesignSystem navigate={router.push}>{children}</DesignSystem>
```

The [installation guide](https://fractionui.com/docs-installation) has the steps for Next.js, Vite and Expo.

## Use it

```tsx
import { Badge, Button, Stack, Text } from '@/components/ds';

<Stack gap="group">
  <Text kind="heading" level={2}>Invoice 1048</Text>
  <Badge label="Due today" tone="caution" />
  <Button label="Send a reminder" doneLabel="Sent" onPress={send} />
</Stack>
```

The props are the same on the web and in React Native.

## Put your brand on

Only `name` and `colour.main` are needed:

```json
{ "name": "harbour", "colour": { "main": "#0B5D4B" } }
```

```bash
npx -y https://fractionui.com/cli/0.1.0 brand . brand.json
```

A colour that would be hard to read becomes the nearest one that is not, and the command tells you which. Token names never change, so a brand never breaks a screen. [Theming](https://fractionui.com/docs-theming) lists what a brand can set.

## Working with agents

**MCP server**, for Claude Code:

```bash
claude mcp add fraction -- npx -y https://fractionui.com/cli/0.1.0 mcp
```

For Codex:

```bash
codex mcp add fraction -- npx -y https://fractionui.com/cli/0.1.0 mcp
```

For Cursor and most others:

```json
{
  "mcpServers": {
    "fraction": { "command": "npx", "args": ["-y", "https://fractionui.com/cli/0.1.0", "mcp"] }
  }
}
```

**Skills.** One for building with Fraction, one that audits a project and one that tries the worst content. Pro adds six for larger jobs, such as a whole page, a brand or a move from another kit:

```bash
npx -y https://fractionui.com/cli/0.1.0 skills
```

**Plain files**, for anything that reads the web: [llms.txt](https://fractionui.com/llms.txt), [llms-full.txt](https://fractionui.com/llms-full.txt), and a Markdown page for each component, such as [docs/badge.md](https://fractionui.com/docs/badge.md).

## Components

<!-- components:start -->
[Accordion](https://fractionui.com/accordion) · [Address Finder](https://fractionui.com/address-finder) · [Alert](https://fractionui.com/alert) · [Announcement Bar](https://fractionui.com/announcement-bar) · [Article Card](https://fractionui.com/article-card) · [Article Text](https://fractionui.com/article-text) · [Avatar](https://fractionui.com/avatar) · [Avatar Group](https://fractionui.com/avatar-group) · [Avatar Upload](https://fractionui.com/avatar-upload) · [Badge](https://fractionui.com/badge) · [Bar Chart](https://fractionui.com/bar-chart) · [Breadcrumb](https://fractionui.com/breadcrumb) · [Button](https://fractionui.com/button) · [Button Group](https://fractionui.com/button-group) · [Calendar](https://fractionui.com/calendar) · [Call to Action](https://fractionui.com/call-to-action) · [Card](https://fractionui.com/card) · [Carousel](https://fractionui.com/carousel) · [Checkbox](https://fractionui.com/checkbox) · [Chip Group](https://fractionui.com/chip-group) · [Code Block](https://fractionui.com/code-block) · [Combobox](https://fractionui.com/combobox) · [Cookie Consent](https://fractionui.com/cookie-consent) · [Copy Button](https://fractionui.com/copy-button) · [Count Badge](https://fractionui.com/count-badge) · [Countdown](https://fractionui.com/countdown) · [Date Picker](https://fractionui.com/date-picker) · [Date Range Picker](https://fractionui.com/date-range-picker) · [Details List](https://fractionui.com/details-list) · [Dialog](https://fractionui.com/dialog) · [Donut Chart](https://fractionui.com/donut-chart) · [Emoji Picker](https://fractionui.com/emoji-picker) · [Empty State](https://fractionui.com/empty-state) · [Error Page](https://fractionui.com/error-page) · [Expandable Text](https://fractionui.com/expandable-text) · [Feedback Button](https://fractionui.com/feedback-button) · [File Dropzone](https://fractionui.com/file-dropzone) · [Filter Toolbar](https://fractionui.com/filter-toolbar) · [Form Field](https://fractionui.com/form-field) · [Gauge](https://fractionui.com/gauge) · [Hero](https://fractionui.com/hero) · [Hover Card](https://fractionui.com/hover-card) · [Icon](https://fractionui.com/icon) · [Icon Button](https://fractionui.com/icon-button) · [Inline Edit](https://fractionui.com/inline-edit) · [Input](https://fractionui.com/input) · [Kbd](https://fractionui.com/kbd) · [Lightbox](https://fractionui.com/lightbox) · [Line Chart](https://fractionui.com/line-chart) · [Link](https://fractionui.com/link) · [List Row](https://fractionui.com/list-row) · [Menu](https://fractionui.com/menu) · [Metric Card](https://fractionui.com/metric-card) · [Notification List](https://fractionui.com/notification-list) · [Number Field](https://fractionui.com/number-field) · [Page Header](https://fractionui.com/page-header) · [Pagination](https://fractionui.com/pagination) · [Password Strength](https://fractionui.com/password-strength) · [Photo Grid](https://fractionui.com/photo-grid) · [Popover](https://fractionui.com/popover) · [Product Card](https://fractionui.com/product-card) · [Progress](https://fractionui.com/progress) · [Prompt Box](https://fractionui.com/prompt-box) · [Pull to Refresh](https://fractionui.com/pull-to-refresh) · [Radio Group](https://fractionui.com/radio-group) · [Rating](https://fractionui.com/rating) · [Reactions](https://fractionui.com/reactions) · [Scroll Area](https://fractionui.com/scroll-area) · [Segmented Control](https://fractionui.com/segmented-control) · [Select](https://fractionui.com/select) · [Selection Bar](https://fractionui.com/selection-bar) · [Sheet](https://fractionui.com/sheet) · [Sign In Form](https://fractionui.com/sign-in-form) · [Site Footer](https://fractionui.com/site-footer) · [Site Header](https://fractionui.com/site-header) · [Skeleton](https://fractionui.com/skeleton) · [Slider](https://fractionui.com/slider) · [Sparkline](https://fractionui.com/sparkline) · [Split Bar](https://fractionui.com/split-bar) · [Split Button](https://fractionui.com/split-button) · [Spoiler](https://fractionui.com/spoiler) · [Stack](https://fractionui.com/stack) · [Status Dot](https://fractionui.com/status-dot) · [Stepper](https://fractionui.com/stepper) · [Switch](https://fractionui.com/switch) · [Tab Bar](https://fractionui.com/tab-bar) · [Table](https://fractionui.com/table) · [Table of Contents](https://fractionui.com/table-of-contents) · [Tabs](https://fractionui.com/tabs) · [Tag Input](https://fractionui.com/tag-input) · [Text](https://fractionui.com/text) · [Time Picker](https://fractionui.com/time-picker) · [Timeline](https://fractionui.com/timeline) · [Toast](https://fractionui.com/toast) · [Tooltip](https://fractionui.com/tooltip) · [Tree View](https://fractionui.com/tree-view)
<!-- components:end -->

## Free and Pro

Everything in this repository is free under the MIT licence, and stays free. [Fraction Pro](https://fractionui.com/docs-pro) adds the components below, with six more skills. Every one has an open page with its props and a working preview. Its source needs a licence key, and is not in here. No free component depends on a Pro one.

<details>
<summary>What comes with Pro</summary>

<!-- pro:start -->
[Activity Heatmap](https://fractionui.com/activity-heatmap) · [Activity Rings](https://fractionui.com/activity-rings) · [API Keys](https://fractionui.com/api-keys) · [App Shell](https://fractionui.com/app-shell) · [Backdrop](https://fractionui.com/backdrop) · [Basket](https://fractionui.com/basket) · [Beeswarm](https://fractionui.com/beeswarm) · [Board](https://fractionui.com/board) · [Booking Pill](https://fractionui.com/booking-pill) · [Branch Graph](https://fractionui.com/branch-graph) · [Card Stack](https://fractionui.com/card-stack) · [Chat Thread](https://fractionui.com/chat-thread) · [Chord Diagram](https://fractionui.com/chord-diagram) · [Color Picker](https://fractionui.com/color-picker) · [Command Menu](https://fractionui.com/command-menu) · [Comments](https://fractionui.com/comments) · [Comparison Table](https://fractionui.com/comparison-table) · [Contact Form](https://fractionui.com/contact-form) · [Control Center](https://fractionui.com/control-center) · [Data Table](https://fractionui.com/data-table) · [Diagram](https://fractionui.com/diagram) · [Document Viewer](https://fractionui.com/document-viewer) · [Event Stream](https://fractionui.com/event-stream) · [Feature Section](https://fractionui.com/feature-section) · [Figures Row](https://fractionui.com/figures-row) · [Image Compare](https://fractionui.com/image-compare) · [Image Trail](https://fractionui.com/image-trail) · [JSON Viewer](https://fractionui.com/json-viewer) · [Keycap Keyboard](https://fractionui.com/keycap-keyboard) · [Link Unfurl](https://fractionui.com/link-unfurl) · [Logo Row](https://fractionui.com/logo-row) · [Map View](https://fractionui.com/map-view) · [Moodboard](https://fractionui.com/moodboard) · [Newsletter Form](https://fractionui.com/newsletter-form) · [Now Playing](https://fractionui.com/now-playing) · [Onboarding Checklist](https://fractionui.com/onboarding-checklist) · [Payment Flow](https://fractionui.com/payment-flow) · [Peel](https://fractionui.com/peel) · [Plan Switcher](https://fractionui.com/plan-switcher) · [Playful Title](https://fractionui.com/playful-title) · [Pricing Table](https://fractionui.com/pricing-table) · [Product Gallery](https://fractionui.com/product-gallery) · [Race Bar Chart](https://fractionui.com/race-bar-chart) · [Radar Chart](https://fractionui.com/radar-chart) · [Referral Card](https://fractionui.com/referral-card) · [Reorderable List](https://fractionui.com/reorderable-list) · [Resizable Panels](https://fractionui.com/resizable-panels) · [Rich Text Editor](https://fractionui.com/rich-text-editor) · [Ridgeline](https://fractionui.com/ridgeline) · [Sankey Flow](https://fractionui.com/sankey-flow) · [Save Bar](https://fractionui.com/save-bar) · [Schedule](https://fractionui.com/schedule) · [Server Rack](https://fractionui.com/server-rack) · [Settings Page](https://fractionui.com/settings-page) · [Share Access](https://fractionui.com/share-access) · [Share Sheet](https://fractionui.com/share-sheet) · [Shortcut Recorder](https://fractionui.com/shortcut-recorder) · [Sidebar](https://fractionui.com/sidebar) · [Signature Pad](https://fractionui.com/signature-pad) · [Slope Chart](https://fractionui.com/slope-chart) · [Social Proof Toast](https://fractionui.com/social-proof-toast) · [Speculative Decoding](https://fractionui.com/speculative-decoding) · [Split View](https://fractionui.com/split-view) · [Step Form](https://fractionui.com/step-form) · [Streamgraph](https://fractionui.com/streamgraph) · [Sunburst](https://fractionui.com/sunburst) · [Team Members](https://fractionui.com/team-members) · [Terminal](https://fractionui.com/terminal) · [Testimonial](https://fractionui.com/testimonial) · [Ticket](https://fractionui.com/ticket) · [Tone Tuner](https://fractionui.com/tone-tuner) · [Trace View](https://fractionui.com/trace-view) · [Treemap](https://fractionui.com/treemap) · [Upgrade Prompt](https://fractionui.com/upgrade-prompt) · [Vector Search](https://fractionui.com/vector-search) · [Video Player](https://fractionui.com/video-player) · [Voice Recorder](https://fractionui.com/voice-recorder) · [Waffle Chart](https://fractionui.com/waffle-chart)
<!-- pro:end -->

</details>

## If something goes wrong

| What you see | What to do |
|---|---|
| Components have no colour | Put `data-theme="vellum"` on the `html` element |
| Text is in the wrong font | Check that `components/ds/fonts` was copied with the rest |
| Links reload the whole page | Give `DesignSystem` your router in `navigate` |
| `@/components/ds` is not found | Point `@/*` at your source folder in `tsconfig.json`, or import by its path |
| An update skipped a file | You have changed that file. Add `--update` to replace it with the new version |
| The agent writes its own button | Run `init` in that project, then restart the agent so it reads `AGENTS.md` |

[Troubleshooting](https://fractionui.com/docs-troubleshooting) has more, for the MCP server and the command line. Anything else: [open an issue](https://github.com/alistair1571/Fraction-UI/issues).

## Where it stands

This is an early release. It has been put into new Next.js, Vite and Expo projects and run in the iOS Simulator. It has not been tried on a real phone or on Android. Screens and AI, two sections of the site, are still to come.

## What is in here

| Folder | What it holds |
|---|---|
| `tokens/`, `brands/`, `themes/` | Token names, our own brand file, and what no brand changes |
| `specs/` | A typed spec for each component. The docs are made from it |
| `components/` | The source, web and React Native, side by side |
| `skill/` | The hand-written parts of the skills, the MCP server and the command line tool |
| `site/` | The guides, the changelog and the icons. The rest of fractionui.com is not in here, because it shows Pro components |
| `scripts/` | What builds and checks all of it |
| `tests/` | Component, accessibility and delivery tests |
| `docs/`, `catalogue.md`, `dist/` | Made by `npm run build`. Do not edit |

To run it here you need Node 23.6 or later:

```bash
npm install && npm test
```

## Contributing

Faults, questions and ideas for components are welcome. A component starts as a spec that is agreed before any code. [CONTRIBUTING.md](CONTRIBUTING.md) explains how.

## Credits

- Icons are from [Lucide](https://lucide.dev) (ISC). The marks of Claude, OpenAI, Cursor and v0 on the site are from [LobeHub Icons](https://github.com/lobehub/lobe-icons) (MIT) and belong to their owners.
- [Geist and Geist Serif](fonts/Geist-OFL.txt) are under the SIL Open Font License.

## Licence

[MIT](LICENSE). Use it in anything, including paid work. Fraction Pro has [a licence of its own](https://fractionui.com/docs-licence).
