# Troubleshooting

What goes wrong with the MCP server and the command line, and how to put it right.

## Check these first

Two commands find most problems. The first should print a version, and the second should answer with one line that names `fraction`.

```bash
{{cli}} --version
```

```bash
echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' | {{mcp}}
```

If both work, the tools are fine and the fault is in the agent's settings. If either fails, start with the command line.

## The MCP server

| What you see | What to do |
|---|---|
| The agent does not list `fraction` | Start the agent again in the project's own folder. It reads its settings only as it starts |
| Claude Code lists it as failed | Run `claude mcp list` for the reason. Then run the second command above in the same folder |
| Claude Code never asked to use it | Someone said no before. Run `claude mcp reset-project-choices`, and start again |
| Cursor shows a red dot | Open the server's log from the MCP settings. Most often Cursor cannot find `npx`, as below |
| Codex does not show it | Trust the folder. Or add it for every project with `codex mcp add` |
| It times out the first time | The first start fetches the tools. Run the first command above once, then start the agent again. In Codex, raise `startup_timeout_sec` |
| `spawn npx ENOENT` | The app cannot find Node. Give the full path that `which npx` prints as `command` in the settings |
| On Windows, nothing starts | Use `cmd` as the command, and put `/c` and `npx` first in `args` |
| It answers, and the agent still writes its own parts | Check that `AGENTS.md` has the Fraction rules, and that `CLAUDE.md` points to it. Running `init` again adds what is missing |
| `measure_page` says Chrome was not found | Set `CHROME` to where your browser is. Node 22 is needed too |

## The command line

| What you see | What to do |
|---|---|
| `No package.json in …` | Run it in the project's own folder. In a monorepo, that is the app and not the top |
| `npx` asks to install something | That is the tool itself. Say yes, or keep `-y` in the command |
| `Unsupported engine`, or a mistake in the syntax | Node is too old. Use 20 or later |
| `404`, or it cannot be fetched | A proxy or a firewall is in the way. Open the address in a browser. A company network may need `npm config set proxy` |
| It fetches an old version | The version is part of the address. Copy the command from this site again |
| It ends with code 2, and names files it left alone | Those files are not the same as this version, because someone changed them. Look at the differences, then add `--update` to replace them |
| `There is no …` | The name is not one of ours. The answer lists what there is |
| `… is part of Fraction Pro` | It needs a licence key. See [Fraction Pro](docs-pro.html) |
| `… is for web only` | Its page says what an app uses in its place |
| `.mcp.json is not valid JSON` | Mend the file and run it again. Nothing was changed |

## The shadcn command

| What you see | What to do |
|---|---|
| It asks to create `components.json` | It is not needed. Say no, or use the `add` command in its place |
| It asks whether to replace a file | You have it already. Say no to keep yours |
| `401` or `Unauthorized` | A Pro component needs your key. See [Fraction Pro](docs-pro.html) |
| The import is not found | Files go in `components/ds`. Point `@/*` at the folder that holds it, in `tsconfig.json` |

## On the screen

| What you see | What to do |
|---|---|
| No colours, and plain text | Put `data-theme="vellum"` on the `html` element |
| The wrong font | Check that `components/ds/fonts` is there. In an app, load the fonts before the first screen |
| Everything is centred, or the colours clash | Take out the styles your starter project came with, such as Vite's `index.css` |
| Links load the whole page | Give `DesignSystem` your router in `navigate` |
| A white flash in dark mode | Put the short script from [setup.md](/setup.md) at the top of `head` |
| `showModal is not a function` in tests | jsdom has no dialogs. [setup.md](/setup.md) has the two lines to add |

## Still stuck?

[Open an issue]({{issues}}) with the command, everything it printed, and what `node --version` says. Leave your licence key out of it.
