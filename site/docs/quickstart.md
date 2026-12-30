# Quickstart

From an empty terminal to an agent building with Fraction, in about two minutes.

## Before you start

A React 19 project, or one in Expo, with a `package.json`. You also need Node 20 or later: `node --version` tells you. No account is needed.

## Set the project up

Run this in the project's own folder.

```bash
{{init}}
```

It copies in Text, Stack and Button with the theme and fonts. It writes the rules your agents read into `AGENTS.md`, and connects Claude Code, Cursor and Codex. What your files already hold is kept.

Then put the theme on, once. In Next.js, that is `app/layout.tsx`. In Vite, it is `index.html`.

```tsx
<html lang="en" data-theme="vellum">
```

For links that do not reload the page, and for Expo, see [Installation](docs-installation.html).

## Claude Code

1. Close Claude Code if it is open in this folder, and start it again with `claude`.
2. It asks whether to use the `fraction` server from `.mcp.json`. Say yes.
3. Type `/mcp`. The list should say that `fraction` is connected.

For every project on this computer, and not only this one:

```bash
claude mcp add --scope user fraction -- {{mcp}}
```

## Cursor

1. Open the folder in Cursor. The set-up wrote `.cursor/mcp.json`.
2. Open Cursor's settings, find MCP, and turn on `fraction`.
3. Wait for the dot beside it to go green. It should list nine tools.

If you set nothing up, paste this into `.cursor/mcp.json` yourself:

```json
{{server}}
```

## Codex

1. Start `codex` in this folder, and trust the folder when it asks. Codex reads a project's own settings only once it is trusted.
2. Type `/mcp`. The list should show `fraction`.

The set-up wrote this into `.codex/config.toml`. The longer wait is for the first start, when the tools are fetched.

```toml
{{codex}}
```

For every project on this computer:

```bash
codex mcp add fraction -- {{mcp}}
```

## Ask for something

Paste this into any of the three.

```text
Build a settings page for a small bakery's ordering app: the shop's name,
opening days and who gets an email when an order comes in. Use Fraction.
Look components up before you use them, draw the loading, empty and error
states, and run check_project at the end.
```

You should see it call `find_components` and `get_component` before it writes anything. If it writes its own button, it has not read the rules: see [Troubleshooting](docs-troubleshooting.html).

## Next

- [Map your design tokens](docs-tokens.html), so that it wears your colours and fonts.
- [Component API and states](docs-api.html), for what every component has in common.
- [Using with AI](docs-ai.html), for each of the nine tools.
