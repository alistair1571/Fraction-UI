# Page shells

The outer frame of a screen: width, padding, columns, background. `AppShell` draws the frame of a web app, and `SettingsPage` a settings page. For the rest, start from the one that fits here and keep its numbers. Widths and columns are yours to change; the tokens are not.

- [The frame of a web app](#the-frame-of-a-web-app): sidebar, page header, finding things
- [The frame of a phone app](#the-frame-of-a-phone-app): tab bar, page header, scrolling
- [A web app page](#a-web-app-page): settings, account, any page of groups
- [A list page](#a-list-page): orders, people, anything with a list to work through
- [A marketing page](#a-marketing-page): the header, the opening, what comes between, the last ask and the footer
- [A React Native screen](#a-react-native-screen): background, scrolling, safe areas, keyboard
- [Patterns](#patterns): getting around, headline with a figure, summary above a list, showing data, which control, what opens and what answers, forms that fail, loading, links without a router, charts

## The frame of a web app

Draw it once, in the layout, and not on each page. `AppShell` holds the `Sidebar`, the page and its `main`, and gives the page its width and its space at the edges. Under 900 wide the menu becomes a bar with a button by itself: do not build a second menu for phones.

```tsx
// app-frame.tsx
import { useState, type ReactNode } from 'react';
import { AppShell, CommandMenu, Menu, Sidebar } from './components/ds';

export function AppFrame({ path, go, children }: { path: string; go: (href: string) => void; children: ReactNode }) {
  const [away, setAway] = useState(false);
  const [finding, setFinding] = useState(false);
  return (
    <AppShell menu={
      <Sidebar
        name="Northside Joinery"
        current={path}
        groups={[
          { items: [{ label: 'Today', href: '/', icon: 'home' }, { label: 'Orders', href: '/orders', icon: 'table', count: 4 }] },
          { label: 'Workshop', items: [{ label: 'Stock', href: '/stock' }, { label: 'Suppliers', href: '/suppliers' }] },
        ]}
        away={away}
        onAway={setAway}
        onFind={() => setFinding(true)}
        bottom={<Menu label="Your account" person={{ name: 'Ada Marlow', detail: 'ada@example.com' }} items={[{ label: 'Settings', onPress: () => go('/settings') }, { label: 'Sign out', apart: true, onPress: () => go('/sign-out') }]} />}
      />
    }>
      {children}
      <CommandMenu open={finding} onOpen={setFinding} groups={[{ label: 'Go to', items: [{ id: 'orders', label: 'Orders', href: '/orders' }, { id: 'stock', label: 'Stock', href: '/stock' }] }]} />
    </AppShell>
  );
}
```

Each page starts with `PageHeader` in place of a `Text kind="title"`:

```tsx
<PageHeader title="Mill Lane" detail="6 visits left" crumbs={[{ label: 'Projects', href: '/projects' }]} actions={<Button label="Book a visit" onPress={book} />} />
```

- **Inside AppShell, leave out the `main`, the width and the padding** of the shells below, because it has them. `width="read"` is for writing, `work` for lists and forms, and `full` for a board or a map.
- **What belongs to the whole app**, such as a bell, goes in `bar`: `<NotificationList look="bell" />`. Something beside every page, such as an assistant, goes in `panel`.
- **Something of your own that sticks to the top** goes at `top: var(--ds-bar, 0px)`, or it hides under the Sidebar's bar on a phone.
- **Two or three sections** need no Sidebar. Use `SiteHeader` with `links`, and `at` for the one people are on, without `signIn`. It marks the section, and folds into a menu on a phone.
- **One CommandMenu for the app.** It listens for its keys by itself.

## The frame of a phone app

`TabBar` sits under the screen, not over it. `ScrollArea height="fill"` tells `PageHeader` how far it has scrolled, so with `stays` the title shrinks into a bar, and the main action stays by the thumb. In a plain `ScrollView` the header still works, but nothing in it moves.

```tsx
// screens/app-frame.tsx
import { useState, type ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, List, ListRow, PageHeader, ScrollArea, Stack, TabBar, useTokens } from '../components/ds';

function Screen({ label, children }: { label: string; children: ReactNode }) {
  const t = useTokens();
  return (
    <ScrollArea label={label} height="fill">
      <View style={{ width: '100%', maxWidth: t.breakpoints.medium, alignSelf: 'center', paddingVertical: t.space.block }}>
        <Stack gap="section" inset="screen">{children}</Stack>
      </View>
    </ScrollArea>
  );
}

export function AppFrame({ start }: { start: () => void }) {
  const t = useTokens();
  const edge = useSafeAreaInsets();
  const [tab, setTab] = useState('today');
  return (
    <View style={{ flex: 1, paddingTop: edge.top, paddingBottom: Platform.OS === 'android' ? edge.bottom : 0, backgroundColor: t.color.canvas }}>
      <Screen key={tab} label={tab === 'today' ? 'Today' : 'Messages'}>
        {tab === 'today' ? (
          <>
            <PageHeader title="Two visits left" detail="Next at 14:00" stays actions={<Button label="Start the next" onPress={start} />} />
            <Card title="Later today" inset="none"><List label="Later today"><ListRow title="14 Mill Lane" detail="Boiler service" value="14:00" /></List></Card>
          </>
        ) : <PageHeader title="Messages" />}
      </Screen>
      <TabBar value={tab} onChange={setTab} items={[{ value: 'today', label: 'Today', icon: 'home' }, { value: 'messages', label: 'Messages', icon: 'mail', count: 3, countLabel: 'unread messages' }]} />
    </View>
  );
}
```

- **The home bar.** `TabBar` leaves room for it on an iPhone. On Android the frame does, with `edge.bottom`.
- **With Expo Router**, draw `TabBar` through the `tabBar` option of `Tabs`, so each section keeps its place.
- **On the web** `TabBar` works too, for an app used mostly on phones. Do not use it with a `Sidebar`.

## A web app page

```tsx
// settings.tsx
import type { ReactNode } from 'react';
import { Card, List, ListRow, Stack, Text } from './components/ds';
import './page.css';

function Section({ title, detail, children }: { title: string; detail?: string; children: ReactNode }) {
  return (
    <section className="section" aria-label={title}>
      <Stack gap="pair">
        <Text kind="heading" level={2}>{title}</Text>
        {detail && <Text kind="small" tone="muted">{detail}</Text>}
      </Stack>
      <Stack gap="group">{children}</Stack>
    </section>
  );
}

export function Settings() {
  return (
    <main className="page">
      <Stack gap="section" inset="screen">
        <Text kind="title" level={1}>Billing</Text>
        <Section title="Past invoices" detail="Open one to print it or save it as a PDF.">
          <Card inset="none">
            <List label="Past invoices">
              <ListRow title="4 December 2026" detail="INV-1042" value="£129.60" valueDetail="Paid" href="/invoices/1042" />
            </List>
          </Card>
        </Section>
      </Stack>
    </main>
  );
}
```

```css
/* page.css */
.page { max-width: 1040px; margin-inline: auto; padding-block: var(--space-section) var(--space-page); }
.section { display: grid; gap: var(--space-block); align-items: start; }
.section > * { min-width: 0; }
@media (min-width: 960px) { .section { grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); } }
```

vellum changes layout at 600 and 960. Use the same two widths.

- **Heading levels.** A `Section` title is an `h2`, so give any Card, Alert or EmptyState inside it `level={3}`.
- **Buttons under a heading** stretch in a plain Stack. Give that Stack `align="start"`.
- **Settings in several parts** are a `SettingsPage`, with a `SettingsGroup` for each card and a `Setting` for each row. It has the list of parts, the search and the phone layout. This shell is for a page with one or two groups.
- **Another page in several parts.** Put `Tabs` under the title, with `gap="block"` between them, and the Sections inside each part, `section` apart. Keep the open part in the address. With no router:

```tsx
// use-part.ts
import { useEffect, useState } from 'react';

export function usePart(parts: string[]) {
  const read = () => { const now = location.hash.slice(1); return parts.includes(now) ? now : parts[0]!; };
  const [part, setPart] = useState(read);
  useEffect(() => {
    const changed = () => setPart(read());
    addEventListener('hashchange', changed);
    return () => removeEventListener('hashchange', changed);
  }, []);
  return [part, (next: string) => { location.hash = next; }] as const;
}
```

## A list page

For things people read and open one at a time. Records that people sort, filter, compare or act on together are a `DataTable`. Messages or requests that are opened one after another are a `SplitView`.

One column, 760 wide, so a title and its value stay close enough to read as one line. Group by what needs doing, not by date, with a Card for each group. A press on a row opens a `Sheet` with the details and every action, so the list keeps its place.

```tsx
// orders.tsx
import { Card, List, ListRow, Stack, Text } from './components/ds';
import './list-page.css';

export function Orders({ open }: { open: (id: string) => void }) {
  return (
    <main className="list-page">
      <Stack gap="section" inset="screen">
        <Stack gap="related">
          <Text kind="title" level={1}>One order needs packing</Text>
          <Text tone="muted" numeric>1 to pack, 2 to send</Text>
        </Stack>
        <Stack gap="block">
          <Card title="To pack" inset="none">
            <List label="To pack">
              <ListRow title="Pier Studio" detail="Order 2207, placed 22 December" value="£73.50" onPress={() => open('2207')} />
            </List>
          </Card>
        </Stack>
      </Stack>
    </main>
  );
}
```

```css
/* list-page.css */
.list-page { max-width: 760px; margin-inline: auto; padding-block: var(--space-section) var(--space-page); }
```

## A marketing page

Every section is a component. The page only sets the width and the space between them.

```tsx
// landing.tsx
import { Button, CallToAction, Card, FeatureSection, FiguresRow, Hero, List, ListRow, SiteFooter, SiteHeader } from './components/ds';
import './landing.css';

const trial = { label: 'Ask for a trial', href: '/trial' };

export function Landing() {
  return (
    <>
      <SiteHeader name="Tidewell" at="/" links={[{ label: 'How it works', href: '/how' }, { label: 'Prices', href: '/prices' }]} action={<Button {...trial} size="sm" />} />
      <main id="main" className="landing">
        <Hero
          wash
          title="Know what to bake before the beach fills up"
          text="Tidewell reads the weather, the tide and last year’s till, and tells a café how much to make."
          action={<Button {...trial} size="lg" />}
          terms="30 days free, then £29 a month"
          picture={
            <Card title="Tuesday 10 August" inset="none">
              <List label="Bake list for Tuesday">
                <ListRow title="Fruit scones" detail="Dry from 11, in time for cream teas" value="32" valueDetail="+8" />
              </List>
            </Card>
          }
        />
        <FeatureSection
          title="It knows about the tide"
          text="High water at two empties the beach and fills the café."
          picture={<Card title="High water" level={3} inset="none"><List label="High water"><ListRow title="Tuesday" value="14:05" /></List></Card>}
        />
        <FiguresRow label="The first summer" figures={[{ value: '38%', means: 'less thrown away', source: '61 cafés, June to August 2026' }, { value: '05:00', means: 'when the list is ready', source: 'Our own records since March 2025' }]} />
        <CallToAction title="Your first list could be there tomorrow at five" action={<Button {...trial} size="lg" />} terms="30 days free, then £29 a month" />
      </main>
      <SiteFooter name="Tidewell" links={[{ label: 'Prices', href: '/prices' }, { label: 'Ask us', href: '/contact' }]} legal="Tidewell Ltd, company 01234567" legalLinks={[{ label: 'Privacy', href: '/privacy' }]} />
    </>
  );
}
```

```css
/* landing.css */
/* The same width as the header and the footer, which set their own. */
.landing { display: grid; gap: var(--space-page); width: min(70rem, 100% - 2 * var(--space-block)); margin-inline: auto; padding-bottom: var(--space-page); }
.landing > * { min-width: 0; }
```

- **`SiteHeader` and `SiteFooter` go outside `main`** and across the whole window. The others go inside it.
- **Choose four to six sections** and leave out the rest. A section with nothing true to put in it is left out: `LogoRow`, `Testimonial` and `FiguresRow` take real customers, words and figures only. If you have none, say so to the user and do not make any up.
- **Two of the same section in a row** look like a template. Put something else between two `FeatureSection`s, or change `side`.
- **The wash** is on for one `Hero` on a marketing page. It sits behind the whole window, so do not draw another. It also makes muted text darker on the whole page, so it can be read on the light.
- **The picture in `Hero`** is the only thing on the page with a deep shadow. `FeatureSection` puts its own picture in a tray, so give it no `Tray`.
- **Prices** are `PricingTable`, under a title of your own such as What it costs. Every line of every plan is `ComparisonTable`, on a page of its own if it is long.
- **Questions** are `Accordion` with `title` and `more`. **A message** is `ContactForm`, and **a letter** is `NewsletterForm`.
- **Writing** is `ArticleText` with nothing beside it, and a list of articles is `ArticleCard`s in a grid.
- **Heading levels.** Each section has an `h2`, so a Card inside one takes `level={3}`.
- **The main action** may appear in the header, in `Hero` and at the end, if it is the same action in the same words.

## A React Native screen

vellum does not paint the screen. Without a background the text disappears in dark mode.

```tsx
// screens/today.tsx
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, List, ListRow, Stack, Text, useTokens } from '../components/ds';

export function Today() {
  const t = useTokens();
  const edge = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.color.canvas }}
      contentContainerStyle={{ width: '100%', maxWidth: t.breakpoints.medium, alignSelf: 'center', paddingTop: edge.top + t.space.block, paddingBottom: edge.bottom + t.space.page }}
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
    >
      <Stack gap="section" inset="screen">
        <Stack gap="related">
          <Text kind="title" level={1}>Amlodipine is overdue</Text>
          <Text>It was due at 08:00, 2 hours ago.</Text>
        </Stack>
        <Card title="Later today" inset="none">
          <List label="Later today"><ListRow title="Metformin 500 mg" detail="1 tablet" value="18:00" /></List>
        </Card>
      </Stack>
    </ScrollView>
  );
}
```

- **The space at the end** is `page`, so a toast never covers the last button.
- **Several Cards in groups** take a `Text kind="section" level={2}` above each group.
- **Under a navigator's own header or tab bar**, leave out the matching inset, or the space is added twice.
- **Safe areas** need `react-native-safe-area-context`. Expo Router brings it. Otherwise add it, with its `SafeAreaProvider` around the app.
- **The keyboard.** `automaticallyAdjustKeyboardInsets` works on iOS only. On Android, check that the last field can still be seen while typing.
- **`useTokens()`** works inside `DesignSystem`, so the screen must be its child, not the component that renders it.

## Patterns

**Getting around.** Ask what the person needs to know: where they can go, where they are, or what happened.

| What it is for | Use |
|---|---|
| the main sections of a web app, four or more | `Sidebar` |
| the main sections of a phone app, three to five | `TabBar` |
| the top of every page inside an app | `PageHeader`, which can hold the levels above it |
| levels above a page that has no `PageHeader` | `Breadcrumb` |
| getting anywhere by typing | `CommandMenu` |
| a long article or guide | `TableOfContents` beside it |
| a long list of records people look things up in | `Pagination`; with `look="more"` for things people browse |
| a task in three to six steps, done in order | `Stepper` |
| things to do in any order, when someone is new | `OnboardingChecklist` |
| finding, narrowing and ordering a list | `FilterToolbar` above it |
| account, settings and signing out | `Menu` with `person` |
| moving between workspaces | `Menu` with `person`, and `chosen` on the one in use |
| light, dark and auto | `SegmentedControl` with `useAppearance` |

**Showing data.** Ask what people do with it: read one thing, compare many, or move them about.

| What it is for | Use |
|---|---|
| things to open one at a time | `List` and `ListRow` |
| comparing many things by the same facts | `Table`. It sorts, chooses and edits, and on a phone it turns into rows by itself |
| the facts of one thing, such as an order | `DetailsList` |
| a figure people come back to check | `MetricCard`, three to a page at most |
| what happened, in order | `Timeline` |
| things in an order people choose | `ReorderableList` |
| things that move through stages | `Board`, only if people move them by hand |
| what is on, and when | `Schedule`. To choose one date, `DatePicker` |
| folders and files | `TreeView` |
| two panes people size themselves (web only) | `ResizablePanels` |
| code, a command, or data for developers | `CodeBlock`, `JsonViewer` |

- **`Table`, `Schedule` and `ReorderableList` go in a `Card inset="none"`.** `Board` draws its own columns, so it goes straight on the page.
- **What people move is saved by you.** `onMove`, `onReorder` and `onEdit` return a promise. Answer honestly when it fails, and the component puts things back and says so.
- **Two or three things to do to a row** go in `actions` on `ListRow`: a swipe on a phone, a menu with a mouse.

**Messages from the app.** One at a time. If two would show, the more serious one wins and the other waits.

| What happened | Use |
|---|---|
| everyone needs to know one thing, on every page | `AnnouncementBar`, above the frame |
| a trial is running | `AnnouncementBar` with `trial` |
| things happened while they were away | `NotificationList`, in a `Popover` with `count` on a bell, or as a page on a phone |
| they reached for something their plan does not have | `UpgradePrompt`, at that place, and never when the app opens |
| the site sets cookies it does not need | `CookieConsent`. With none of those, show nothing |
| the whole page cannot be shown | `ErrorPage`. When only a part failed, an `Alert` in that part |

**The headline is a status, the figure sits under it.** Serif is for words, so say what is true in the title ("Amlodipine is overdue") and put the time, amount or count in the line below. If the figure is the point, use `kind="figure"` inside a Card.

**A summary above an edge-to-edge list.** In a Card with `inset="none"`, give the summary its own padding:

```tsx
<Card inset="none">
  <Stack gap="pair" inset="card">
    <Text kind="strong">Next charge on 4 January</Text>
    <Text kind="figure" numeric>£129.60</Text>
  </Stack>
  <List label="Plan"><ListRow title="People" value="18" /></List>
</Card>
```

**Which control.** Ask what the press does, then how many answers there are.

| The person | Use |
|---|---|
| turns something on, and it happens now | `Switch`, at the end of a `ListRow` |
| agrees, or ticks something saved later with a button | `Checkbox` |
| picks one of up to six answers | `RadioGroup` |
| picks one of seven or more | `Select` in a `FormField` |
| changes how the same thing is shown, two to four ways | `SegmentedControl` |
| moves between parts of one thing, such as Items and History | `Tabs` |
| opens an answer or a breakdown in place | `Accordion` |
| filters by any number of short words | `ChipGroup` |
| gives a date | `DatePicker` in a `FormField`. For a birthday in an app for phones, add `reels` |
| gives a first and a last date | `DateRangePicker` in a `FormField` |
| chooses a day where the free days are the point, such as a booking | `Calendar` |
| gives a time | `TimePicker` in a `FormField`. For an alarm or a reminder in an app for phones, add `dial` |
| picks from a long list they know by name, or several from it | `Combobox` in a `FormField` |
| gives several short things that are not in a list, such as email addresses | `TagInput` in a `FormField` |
| gives a small exact count | `NumberField` |
| sets an amount or a range where rough is fine | `Slider`. A long range with small steps: `look="ruler"`. A period over a chart: `whole` |
| changes a number while watching what it does, in an editor | `Input` with a `prefix` and `scrub` |
| says how some writing should sound | `ToneTuner` |
| chooses a keyboard shortcut (web only) | `ShortcutRecorder` in a `ListRow` |
| gives files, or a picture of themselves | `FileDropzone`, `AvatarUpload` |
| gives a postal address | `AddressFinder` |
| changes one piece of text where it stands | `InlineEdit` |
| signs in or joins | `SignInForm`, with `PasswordStrength` under a new password |
| does one of two to four things to the same thing, such as earlier and later | `ButtonGroup` |
| does the usual thing, with a variation one press away | `SplitButton` |

**What opens and what answers.** Start at the top and stop at the first that fits. The quieter one is usually right.

| What happens | Use |
|---|---|
| the result can already be seen on screen, and pressing again takes it back | nothing |
| it worked, people stay on the page, and only the button can say so | `doneLabel` on the `Button` |
| it worked, but nobody can see it, or it can be undone | `useToast`, with Undo as its action |
| it failed, or people need to act on it | `Alert` on the page, near what it is about |
| a few more actions on one row or card | `Menu` |
| a few settings for what is on screen, or a question about something small that cannot be undone | `Popover` |
| the four to eight settings people change all day, in an app that is always open | `ControlCenter` |
| edit or read one thing with the list still behind it | `Sheet` |
| it is serious and cannot be undone, or it could fail | `Dialog`, naming the thing in its title and its button |
| an icon button needs its name shown | `Tooltip`, never for anything people must read |
| a link in a sentence could show two facts about where it leads | `HoverCard`, never for anything a phone user would miss |

**A page that stays open all day**, such as a till, a kitchen or a front desk. People glance at it, so it is built differently from a page they visit.

- **The title says how things stand now**, and changes as they do: "Luna is late", then "Everyone is done for today". Set `document.title` to the same words.
- **What to deal with now** is a `Card` for each, with its facts, its note and its own main button. This is the one place where the main action is not in the `PageHeader`: only the card to act on first has a primary `Button`. The rest of the day is a quiet `List` below.
- **The name of the product**, with one page and no navigation, is one line of `Text kind="strong"` above the title, with the date or time at the other end.
- **It keeps itself up to date.** Fetch again every minute or so and when the page is shown again (`visibilitychange`), because a sleeping tablet stops its timers. New figures replace old ones in place, without a `Skeleton`. If it cannot reach the server, keep what is there and say from when it is.
- **Two people may press at once.** Send what changed and not the whole list, and show what the server answers.
- **Nothing jumps under a finger.** If the order changes after a press, wait until the button has answered.

**A note people must not miss**, such as an allergy or a dog that bites. Put it in sight beside what it is about, never behind a press: an `Icon` and `Text kind="strong"` in a `Stack` with `direction="row"`. `Alert` is for what has just happened, not for a fact about a record.

Do not ask "Are you sure?" about something that can be undone. Do it, and offer Undo:

```tsx
const toast = useToast();
const archive = () => { hide(invoice.id); toast({ message: 'Invoice archived', action: { label: 'Undo', onPress: () => restore(invoice.id) } }); };
```

**Actions on a row.** A row that opens something holds no buttons: its actions go in the Sheet. A row that opens nothing can end in one `Button` or a `Menu`. If two must both be in sight, put them in a `Stack` with `direction="row"` and `size="sm"`: they go under the words when there is no room beside them. In a list people work in all day, give that `Menu` `rightClick`. When a row goes, vellum moves the keyboard to the next one. If someone may not do it, such as removing the owner, leave the button out and say why in `detail`.

**Small marks on a row.** One at most, in `trailing`. They cannot be pressed, so the row may still open something.

| It says | Use |
|---|---|
| a stage that someone set, such as Paid | `detail` or `valueDetail` with a tone, or `Badge` outside a list |
| how something is running right now | `StatusDot` |
| how many new things are waiting | `CountBadge` |
| who is on it | `AvatarGroup` |
| the keys that do it | `Kbd` |

**A Save button that says Saved.** Return a promise that ends in `true` only when it worked. The button shows the rest by itself, so it needs no `loading`:

```tsx
const save = async () => { try { await send(form); return true; } catch { setFailed(true); } };
<Button label="Save changes" doneLabel="Saved" onPress={save} />
```

**Long lists and long writing.** Let the page scroll. Use `ScrollArea` only where a panel must keep its height, or something wide cannot be made narrower. `ExpandableText` is for writing by other people, never for your own.

**Something long that can fail**, such as sending or exporting. While it runs, `Progress` takes the place of the button, and says whether people can leave. Turn off only what would change the result. If it fails, put an `Alert` there, saying how far it got and what is safe, with the original button under it, now called "Try again". Leave `action` off that Alert, or there are two. When it works, a positive `Alert` stays in view. Add a toast only if people may be looking at another part by then.

**A link or code to copy.** A read-only `Input` that fills the row, with `CopyButton` beside it. It says by itself whether it worked, so it needs no toast and no `Alert`.

```tsx
<Stack gap="related" direction="row">
  <Stack gap="pair" grow><Input type="url" label="Invite link" value={link} onChange={() => {}} readOnly /></Stack>
  <CopyButton value={link} about="the invite link" size="lg" />
</Stack>
```

**An Undo that stops applying**, because the list was sent or the page closed. Calling `toast` returns a function that closes it, so nobody presses an Undo that cannot work:

```tsx
const dismiss = useRef(() => {});
const remove = () => { dismiss.current = toast({ message: 'Note removed', action: { label: 'Undo', onPress: putBack } }); };
const send = () => { dismiss.current(); sendReport(); };
```

**A form in a Sheet.** Pass `loading` while it saves and `error` if it fails. The message sits by the button, and what people typed stays. For an address, use the `address`, `town` and `postcode` types, so the browser or phone can fill it in.

**Changes that can be lost.** In a Sheet, pass `unsaved`, and it asks before it closes. On a page with fields, use a `SaveBar`: it shows by itself, counts the changes, and asks before people leave.

**A long form.** Up to about eight fields stay on one page. More than that, or answers that change what comes next: `StepForm`.

**A group of settings.** Each row says what it does. A switch on its own acts at once, with no Save button, and if saving fails, put `value` back and say so in the row's `error`. Fields that are typed in are saved together with a `SaveBar`. Do not mix the two in one group.

**Accounts.** People and their roles: `TeamMembers`. The plan and what it costs: `PlanSwitcher`. Keys for other software: `ApiKeys`. Each asks before anything that cannot be undone, so put no Dialog of your own round it.

```tsx
<Card title="Emails to you" inset="none">
  <List label="Emails to you">
    <ListRow title="Receipts" detail="When a payment goes through" trailing={<Switch label="Receipts" value={receipts} onChange={setReceipts} />} />
  </List>
</Card>
```

**A form that fails.** Field problems go on the fields, and focus moves to the first one. A problem with the whole form, such as no connection, goes in an `Alert` above the button, never on a field that is correct.

```tsx
// booking-form.tsx
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Alert, Button, FormField, Input, Stack } from './components/ds';

export function BookingForm({ send }: { send: (dog: string) => Promise<void> }) {
  const form = useRef<HTMLFormElement>(null);
  const [dog, setDog] = useState('');
  const [failed, setFailed] = useState(0);
  const [state, setState] = useState<'ready' | 'sending' | 'broken'>('ready');
  const error = failed && !dog.trim() ? "Enter the dog's name" : undefined;
  useEffect(() => { if (failed) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(); }, [failed]);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!dog.trim()) return setFailed((n) => n + 1);
    setState('sending');
    try { await send(dog.trim()); setState('ready'); } catch { setState('broken'); }
  };
  return (
    <form ref={form} onSubmit={submit} noValidate>
      <Stack gap="block">
        <FormField label="Dog" error={error}><Input value={dog} onChange={setDog} /></FormField>
        {state === 'broken' && <Alert tone="negative" title="We could not book the walk" detail="Check your connection and try again. Nothing you typed is lost." />}
        <Button label="Book walk" submit loading={state === 'sending'} />
      </Stack>
    </form>
  );
}
```

On React Native there is no way yet to move focus to a field. The errors are still read aloud.

**The same action on every row.** Words alone would read "Remove, Remove, Remove" to a screen reader. Say which one with `about`: `<Button label="Remove" about="office@example.com" />`. It is read aloud and not shown. An `IconButton` says it in its label: `label="Remove office@example.com"`.

**Loading, empty and failed.** Keep the page title in all of them. Loading, empty and full share one Card, so only its inside changes. An `Alert` has its own edge, so it takes the place of the Card. Give `Skeleton` the shape of what is coming. When refreshing content that is already there, leave it on screen and show nothing.

```tsx
{failed ? <Alert tone="negative" title="The invoices did not load" detail="Check your connection and try again." action={{ label: 'Try again', onPress: load }} /> : (
  <Card title="Invoices" inset={invoices && !invoices.length ? 'card' : 'none'}>
    {!invoices ? <Skeleton label="Loading invoices" count={3} />
      : !invoices.length ? <EmptyState title="No invoices yet" detail="Each one you send will be listed here." action={{ label: 'New invoice', href: '/invoices/new' }} />
      : <List label="Invoices">{invoices.map((x) => <ListRow key={x.id} title={x.customer} value={x.total} />)}</List>}
  </Card>
)}
```

**Links with no router.** Leave `navigate` out and links load the page normally. For a prototype with several screens in one page, use `#/address` links and listen for `hashchange`.

**Pictures that explain a product.** Use one only when it says something the words beside it cannot. How things connect, what happens in what order, or what takes over: `Diagram`, with `steps`. What it works with: `Diagram` with `look="round"`. What is happening now: `EventStream`, and made-up events need `example`, so nobody takes them for real ones. Where the time in one request went: `TraceView`. Which machine needs a hand: `ServerRack`. Search by meaning: `VectorSearch`. Why a model answers fast: `SpeculativeDecoding`. Something that improves over time: `LineChart` with `stops`. Commands to copy: `Terminal`. Shortcuts: `KeycapKeyboard` (web only). None of them plays until it is pressed. Never start one yourself, and one or two on a page is enough.

**Showpieces.** These are the loudest things here, so one per marketing page at most, and none on most pages. Leave it out when the page is about price, support or anything urgent. Behind a headline: `Backdrop`. The headline itself, when it is short: `PlayfulTitle`. A studio's work: `Moodboard`, or `ImageTrail` round one sentence. Two states of one picture, with something worth finding: `Peel`. A house or a place: `Hero` with `inside`. Records, books and films: `Carousel` with `show="covers"`. Some have a job, so they may be in an app: `CardStack` as a pile to go through or a wallet, `Ticket` for something to show or use once, `Spoiler` for what someone may not want to know yet, `ProductCard` with `basket`, `PaymentFlow` with `mirror`, and `Stack` with `rise` for a list that gets longer. Keep `celebrate` on `Button` for the end of something long, once, and `shine` on `Card` for one card that was earned. `Backdrop`, `PlayfulTitle`, `ImageTrail` and `Peel` are for web only.

**Charts.** Start from the question, not the shape. How it changed: `LineChart`. Which is more: `BarChart`, with `rows` when things have names. What it is made of: `DonutChart` for three to five parts, `SplitBar` when it is one line in a card, `Treemap` for many. Whether it is as it should be: `Gauge`, with a range someone gave you. One figure and its trend: `MetricCard`. A trend inside a row: `Sparkline`. These ten answer rarer questions, and each takes a minute to read, so use one only when it is the point of the screen. Before and after for many things: `SlopeChart`. Every single one in a spread: `Beeswarm`, or `Ridgeline` for several spreads. How a mix changed over ten moments or more: `Streamgraph`. Parts within parts: `Sunburst`. Money or people through several steps: `SankeyFlow`, and `ChordDiagram` when they go both ways. The character of one thing: `RadarChart`. Who led and when: `RaceBarChart`. Who changed what, on which branch: `BranchGraph`. Each but the last needs a `summary`, one true sentence worked out from the figures, such as Derby passed Matlock in June. Never put two units on one chart, never colour bars one by one, and never make up figures to fill one. Use `empty` until there are some.
