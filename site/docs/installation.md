# Installation

Add Fraction's components to a project with one command, or copy them by hand.

## What you need

React 19, and TypeScript with the `@/` path set up, as Next.js and Vite have it. For an app, Expo or React Native with `react-native-svg`. Tailwind is not needed, and neither is a `components.json`.

## Set a project up

This is the quickest way in. It copies the first components, the theme and the fonts, writes the rules for agents into `AGENTS.md`, and connects Claude Code and Cursor.

```bash
{{init}}
```

Run it in the project's own folder. It keeps what your files already hold, and running it again changes nothing. Add `--dry-run` to see what it would do first.

## Add one component

Each component brings the files it relies on, so you never have to work out what else it needs.

```add badge
```

For React Native, add `-native` to the name, as in `badge-native`. Every component's own page has its command, ready to copy.

```tsx
import { Badge } from '@/components/ds/badge';
```

## Put the theme on

Do this once. On the web, name the theme on the `html` element, and wrap the app in `DesignSystem` so that links do not reload the page.

```tsx
import { DesignSystem } from '@/components/ds/design-system';

<html lang="en" data-theme="vellum">
  <body>
    <DesignSystem navigate={router.push}>{children}</DesignSystem>
  </body>
</html>
```

In an app, pass the theme in instead.

```tsx
import { DesignSystem, vellum } from '@/components/ds/design-system';

<DesignSystem theme={vellum} navigate={router.push}>{children}</DesignSystem>
```

An app also has to load the fonts before its first screen. `setup.md` in the skill has the code for Expo, and for each web framework.

## Update later

The components are your project's own files. To bring in a newer version, run the add command again with `--update`. Without it, a file someone has changed is left alone and named in the answer.

```bash
{{add}} . Badge --update
```

## By hand

Open a component's page, choose Manual under Installation, and copy each file into `components/ds`, keeping the folders as they are. **Copy** above the preview takes all of them at once.
