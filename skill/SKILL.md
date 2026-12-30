---
name: fraction
description: Build user interface with Fraction, the design system whose style is vellum - its real components, spacing, type and colour, for React web and React Native. Use this whenever a project contains Fraction (a components/ds folder, data-theme="vellum", or DesignSystem theme={vellum}) and the work touches anything on screen, such as a page, form, list, card, settings screen, dashboard, marketing page, restyle or UI fix, even if the user never says "design system". Use it too when the user asks for Fraction or vellum, for "our design system" or "my design system", or wants to start a new React or Expo project with it. Do not use it to restyle a project that has its own design, unless the user asks for Fraction there.
---

# Building with Fraction

Fraction is the design system. vellum is its one style, and the name of the theme in code.

Fraction exists so that nobody has to redecide what a button, a heading or a gap looks like. Your judgement goes into what the screen says and in what order. How it looks is already settled, and inventing any part of it is the failure this system was made to stop.

## Before you start

**Is this a Fraction project?** Look for a `components/ds` folder with a `theme/vellum` file in it.
- It is there: carry on.
- It is a new or unstyled project and the user wants Fraction: do the one-off steps in `references/setup.md`.
- The project has its own design rules, tokens or component kit: its rules win. Say so and ask before bringing Fraction in. Two systems in one product is worse than either.

**Is the `fraction` MCP server connected?** Its tools do the same as the scripts and files here: `find_components`, `get_component`, `get_guide`, `get_job`, `add_components`, `check_project`, `measure_page`, `sample_site` and `apply_brand`. Use whichever is at hand, not both.

vellum is the only style. Do not offer the user alternatives or variations of it.

**Read `references/names.md` whole.** It has every component with its job on one line, the spacing and colour names, and the rules of the style.

**Then print the catalogue entry of each component you will use.** It has the props, when not to use it, and an example. Props are few and exact, so guessing them mostly fails. The whole catalogue is far too long to read, so take entries by name, two or three at a time:

```bash
sed -n '/^## ListRow$/,/^## /p' references/catalogue.md
```

Open `references/components/<name>.md` when you need more: other examples, states, or what it does by itself on a phone.

**Start from a shell in `references/screens.md`.** It has the frame of a web app and of a phone app, a web app page, a list page, a marketing page and a React Native screen, plus patterns for getting around, forms that fail, lists with a summary and charts. The components do not set page width, page padding or the native background, so that file does.

## Free and Pro

An entry whose first line ends in Pro needs a licence key. `add.mjs` and `add_components` use the key on this computer, and say so if there is none. Then you have two honest ways on: build that part from free components and tell the user what is plainer about it, or tell them that Fraction Pro has it and where. Do not copy a Pro component from its page, and do not ask for the key in the chat: the user saves it themselves with the `key` command.

## Larger jobs

Each of these has a page with the steps from start to finish. Read it before starting that job. A page that is not there comes with Fraction Pro: `get_job` fetches it if there is a key, and if not, do the job with the steps below.

| The user wants | Read |
|---|---|
| A whole page, from a sentence or a brief | `references/jobs/page.md` |
| Their own brand on it, from a site, Figma or a guide | `references/jobs/brand.md` |
| An existing interface moved onto Fraction | `references/jobs/move.md` |
| To know how consistent a project is | `references/jobs/check.md` |
| It to work on phones, tablets and wide screens | `references/jobs/responsive.md` |
| It to work with a keyboard, a screen reader or large text | `references/jobs/access.md` |
| Better movement, or less of it | `references/jobs/motion.md` |
| To know what breaks with real content | `references/jobs/stress.md` |

## Build the screen

1. **Write down what the screen is for**, in one sentence, and the one thing a person came to do or find out. That thing gets the headline or the only primary button. Everything else is quieter. Say it as a status in words, with the figure on the line below. Small counts go in the title as words ("Two rooms left to check"). A page with no single status, such as settings, takes its plain name.
2. **List the real content.** Use the project's data. If there is none, write plausible specifics ("14 Mill Lane, 6 drops") and tell the user they are samples. Never invent customer names, quotes, ratings or numbers and present them as fact.
3. **Pick a component for each piece** from the catalogue. Repeated lines are `ListRow` in a `List`, not a grid of cards. A card is for one group that needs setting apart; most groups only need space. For a choice, see [Which control](references/screens.md#patterns), and for anything that opens or reports back, [What opens and what answers](references/screens.md#patterns).
4. **Copy in what is missing.** `<skill>` is the folder this file is in.

   ```bash
   node <skill>/scripts/add.mjs <project folder> Card ListRow
   ```

   It copies the source, what it relies on, and updates the index. `List` comes with `ListRow`, and `Tray` with `Card`. It will not overwrite a file someone has changed. Then import from the project's `components/ds`. A few are for web only (such as `AppShell`, `Sidebar`, `TableOfContents`, `CookieConsent`, `ShortcutRecorder`, `KeycapKeyboard`, `Backdrop`, `PlayfulTitle`, `ImageTrail` and `Peel`), and the script says so.
5. **Compose with `Stack`.** It owns all the space between things. Pick the gap by relationship (`pair`, `related`, `group`, `section`), not by size.
6. **Ask in proportion.** What can be undone happens at once, with Undo in a `Toast`. A small thing in a list that cannot be undone asks in place, with `confirm="ask"` on its `Button`. Something serious gets a `Dialog`.
7. **Draw every state that can happen**: loading, empty, error, one item, many items, long words. Use `Skeleton` while content loads, `EmptyState` when there is none, and `Alert` when it failed. `Required states` in each component's page says which of the three it draws by itself, which are yours, and which cannot happen there. Do the ones marked You. With no backend, build the states the screen itself can reach, and tell the user which are left.

**Let it move.** Movement is part of how vellum feels, and every component already brings its own: presses give, lists open from their button, figures roll, a wrong answer shakes. So choose props that let it show (`doneLabel` on a button that saves, `error` on the field that is wrong, `whenChanged` on a figure that is updated, content inside a `Skeleton` with `ready`) and pass a changed value to the same component, rather than drawing a new one. A `key` that changes with the value stops all of it. On your own parts, move only what changed, and show where it came from or went. Each motion token is a time and a curve together: `var(--motion-effect-fast)` for colour and fading, `var(--motion-move-fast)` for what moves. Read `references/motion.md` before you write any movement, or decide how one page gives way to the next. Nothing moves just because the page loaded.

**The user has brand colours or fonts?** Put them on once with `scripts/brand.mjs`, as `references/setup.md` shows. Never write a brand's colour into a screen or a component.

Page grids, column widths and position are yours to write in plain CSS or native styles. Colour, type, spacing, corners and shadow come from the tokens: `var(--color-ink-muted)`, `var(--space-group)` on web, `useTokens()` on native.

Do not edit files inside `components/ds`. A change there makes one project drift from the rest. If a component cannot do what the screen needs, tell the user what is missing.

## What gives generated design away

These are the habits to notice in your own draft. Each fills space without telling anyone anything.

- Three equal cards of adjectives. Show one real thing instead.
- An icon in a tinted tile above every heading.
- A small capitals label above every section.
- A row of big numbers nobody asked for.
- A card inside a card.
- Everything centred, everything the same size.
- A figure, time or price inside a `display` or `title` line. Those are serif, and serif is for words. Watch for values that arrive through a variable, because the check script cannot see them.
- Copy that could belong to any company: "Seamless", "Powerful", "All in one place". Say what it does, in sentence case.

A useful test: cover the logo. If the screen could belong to anyone, the content is not specific enough yet. Fix that with content, not decoration.

## When nothing in the catalogue fits

The 174 components cover most screens, but not everything: there is no drawing board or page builder, for example.

1. See if a built one does the job honestly. One figure with its trend is a `MetricCard`, and a route is often a list of stops, not a map.
2. If not, build that one control in its own file under `components/pending/`, following `references/stand-in.md`. Never build it inside a screen, because one file can be reused, checked and swapped later.
3. Tell the user which one was missing and where the stand-in is.

## Check before you say it is done

```bash
node <skill>/scripts/check.mjs <project folder> [files you changed]
```

It lists hard-coded colours, type, spacing, corners and shadows, bare HTML elements, other icon sets, and missing set-up. Fix what it finds in your own files. In an older project, pass only the files you changed, and mention the rest without fixing them.

If something must stay, such as a brand colour in a partner's logo, put the reason on the line above: `/* ds-ignore: partner's logo colour */`. In a `components/pending/` file, that is also how to allow the native element. Tell the user about each one. An exception nobody hears about is how consistency goes.

That script reads code. This one opens the page and measures it, in about ten seconds:

```bash
node <skill>/scripts/measure.mjs http://localhost:3000/the-page
```

It finds what scrolls sideways, is cut off, is too small to press, has no name, cannot be read, hides its focus or breaks when words grow, and saves pictures. It is for the web, and needs Chrome.

Neither can tell whether the screen is good. So run the type check, then open the pictures or the screen and look: light and dark, 390 wide and at least 1280 wide (for a phone app, a tablet width). Look for one clear starting point, edges that line up, nothing cut off, and focus you can see with the Tab key. If you could not look at it, say so.

## What to tell the user

Keep it short: what you built, any component that was missing and its stand-in, any exceptions, which content is sample, and what you did not check.
