# Using with AI

Let a coding agent look components up and add the real ones, so that it does not make up its own.

## MCP server

Connect it once, and the agent can search, read, add and check without being told where anything is.

Claude Code:

```bash
claude mcp add fraction -- {{mcp}}
```

Cursor, in `.cursor/mcp.json`, and most other tools:

```json
{{server}}
```

VS Code uses `.vscode/mcp.json`, with `servers` in place of `mcpServers`.

| Tool | What it does |
|---|---|
| `find_components` | Finds components by what they are for |
| `get_component` | Reads one component's page, and its source if asked |
| `get_guide` | Reads how to build, set up, lay out and move things |
| `get_job` | Reads the steps for a larger job, such as a whole page or an audit |
| `add_components` | Copies components into a project |
| `check_project` | Finds hard-coded colours, sizes and other kits |
| `measure_page` | Opens a running page, measures it and saves pictures |
| `sample_site` | Reads the colours, fonts and corners of a site you own |
| `apply_brand` | Puts a brand file on |

## From a component's page

The bar above each preview hands that one component over.

- **Claude and Cursor** get a short prompt. They can run commands, so it tells them how to add the real files.
- **ChatGPT and v0** get the page and the full source, because they cannot see your computer. For the largest components this is long, and may be more than they take.
- **MCP** copies the settings above.

## Files to point an agent at

| File | What it holds |
|---|---|
| `llms.txt` | What there is, with a link to each page |
| `llms-full.txt` | Every component's props, and the guides, in one file |
| `docs/<name>.md` | One component in full |
| `AGENTS.md` | The rules to keep in a project |

They are at the top of this site, so `https://fractionui.com/llms.txt` is the first one.

## A prompt that works

Say what the screen is for and what is on it. Leave out how it should look, because that is settled.

```text
Build the billing page with Fraction. People come here to see what they
owe and to download past invoices. Show the plan and next payment first,
then the invoices with their status. Look components up before you use
them, draw the empty and error states, and run check_project at the end.
```
