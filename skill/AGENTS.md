## User interface: Fraction

This project's interface is built with Fraction, a design system whose style is called vellum, in `components/ds`. It settles how things look, so work goes into what a screen says.

- Before building or changing a screen, look the components up. With the `fraction` MCP server: `find_components`, then `get_component`. Without it: `{{docs}}/catalogue.md`, then `{{docs}}/docs/<name>.md`.
- For a whole page, a brand, a move from another kit or an audit, read its steps first: `get_job`, or `references/jobs` in the skill.
- Use the component. Do not write your own button, field, card, dialog or chart, and do not add another UI kit or icon set. If nothing fits, say so.
- Get missing components with `add_components`, or `{{add}} . <Component>`. Never retype one from memory.
- Colour, type, spacing, corners and shadow come from tokens: `var(--color-ink-muted)`, `var(--space-group)` on web, `useTokens()` on native. No hex values, no pixel spacing, no Tailwind colours.
- Do not edit files in `components/ds`. A brand's colours and fonts go in one JSON file, put on with `apply_brand` or `brand.mjs`.
- One primary button in sight at a time. Draw the loading, empty and error states.
- Before saying it is done, run `check_project`, or `{{check}} .`, and fix what it finds in your own files. On the web, then run `measure_page`, or `{{measure}} <address>`, and look at the pictures it saves.
