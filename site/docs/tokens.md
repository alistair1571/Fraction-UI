# Map your design tokens

You have colours, fonts and corners already. This turns them into one brand file, so that Fraction wears them.

## How the mapping works

Fraction has {{count}} token names, and you do not map them one by one. You give it up to seven colours, a corner and two fonts. It works out the rest for light and dark, and checks that every pairing can be read.

Names never change. So you map your values to its names once, in one file, and every component follows.

## Let an agent do it

Paste this into Claude Code, Cursor or Codex, in the project that has your tokens.

```text
Map this project's design tokens to Fraction. Find where they are defined:
CSS variables, a Tailwind theme, a tokens JSON file or a theme object.
Write brand.json using only values you find, and never guess one. Show me
a table of our name, its value and the Fraction name before you run
anything. Then put it on with apply_brand, and list every colour it had
to change so that it can be read.
```

## Colours

Find each of your colours on the left. Write it as a six-figure hex, such as `#0B5D4B`.

| Fraction | shadcn | MUI | Often called |
|---|---|---|---|
| `main` | `--primary` | `primary.main` | primary, brand, action |
| `accent` | none | `secondary.main` | accent, highlight |
| `tint` | `--secondary` | none | secondary, subtle, brand-50 |
| `page` | `--background` | `background.default` | background, canvas |
| `card` | `--card` | `background.paper` | surface, panel |
| `ink` | `--foreground` | `text.primary` | text, foreground |
| `line` | `--border` | `divider` | border, stroke, outline |

shadcn's own `--accent` is what is behind a menu item under the pointer. It is not a brand colour, so leave it out.

These have no name of their own in a brand file, because they are worked out: supporting text, hover, the edge of a field, the focus ring, and the words on a button.

## One token exactly

When a worked-out value is not right, set that token by its own name. This is where the colours for good, bad and warning go.

```json
{
  "name": "Harbour",
  "colour": { "main": "#0B5D4B" },
  "tokens": {
    "light": { "positive": "#0A7A3C", "negative": "#B42318", "caution": "#8A5A00" },
    "dark": { "positive": "#5FD08F" }
  }
}
```

| Yours | Fraction |
|---|---|
| success, `success.main` | `positive`, and `positiveSoft` behind it |
| error, danger, `--destructive` | `negative`, and `negativeSoft` behind it |
| warning, `warning.main` | `caution` |
| muted text, `--muted-foreground` | `inkMuted` |
| muted background, `--muted` | `sunken` |
| `--input` | `controlLine` |
| `--ring` | `focus` |
| `--chart-1` to `--chart-5` | `chart` in the brand file, as a list of five |

[Colours](design-system-colours.html) shows all of them, with what each is for.

## Corners and fonts

One number sets the corners of cards, buttons and fields. shadcn's `--radius: 0.625rem` is `"corner": 10`. If yours differ from each other, use the one on your buttons.

```json
{
  "name": "Harbour",
  "colour": { "main": "#0B5D4B" },
  "corner": 10,
  "fonts": {
    "text": { "family": "Inter", "file": "Inter-Variable.woff2", "weights": { "light": 400, "regular": 500, "strong": 600 } }
  }
}
```

The font's file sits beside the brand file. Leave `file` out if your project loads the font already.

## From Figma or a tokens file

A value may be plain, or in the form that Figma and Style Dictionary write, with `$value`. So you can paste a value across as it is.

```json
{ "name": "Harbour", "colour": { "main": { "$type": "color", "$value": "#0B5D4B" } } }
```

Colours in `oklch`, `hsl` or `rgb` have to become hex first. A reference to another token, such as `{blue.600}`, has to become its value.

## Spacing and type

A brand does not change these. When you move a screen over, pick by what the things are to each other, and not by the nearest number.

{{spacing}}

For words, use Text with a `kind`: `title` for a page, `heading` for a card, `body` for sentences and `caption` for supporting lines. [Typography](design-system-typography.html) shows each one.

## Put it on

```bash
{{brand}} . brand.json
```

Add `--check` to only check the file. The answer lists each colour it had to change. Give that list to whoever owns the brand.

## Keep your old screens in step

While you move over, let your old names point at the new ones. Then both change together, in light and in dark.

```css
[data-theme='vellum'] {
  --primary: var(--color-action);
  --primary-foreground: var(--color-on-action);
  --background: var(--color-canvas);
  --card: var(--color-surface);
  --foreground: var(--color-ink);
  --muted-foreground: var(--color-ink-muted);
  --border: var(--color-line);
}
```

Put it after your old definitions. If they are wrapped in `hsl(…)`, as in older shadcn projects, take the wrapper off where they are used, because these are whole colours. Delete each line once nothing uses it.
