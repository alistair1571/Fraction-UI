# Agent skills

Nine skills that teach an agent to build with Fraction, take on larger jobs, and check its own work by measuring real pages. Three are free, and six come with [Fraction Pro](docs-pro.html).

## The skills

The first one is the base. The others are jobs from start to finish, and use its scripts.

| Skill | What it does |
|---|---|
| `fraction` | The way of working. Used whenever the work touches anything on screen |
| `fraction-page` | Plans, builds and checks one whole page |
| `fraction-brand` | Puts a brand on, from a website you own, Figma or a guide |
| `fraction-move` | Moves an existing interface over, one screen at a time |
| `fraction-check` | Finds what has drifted, and ranks it |
| `fraction-responsive` | Makes a page fit phones, tablets and wide screens |
| `fraction-access` | Keyboard, screen readers, contrast and large text |
| `fraction-motion` | Gives movement the right token, and removes what explains nothing |
| `fraction-stress` | Tries long names, no data, slow loading and failures |

## Install them

For every project on this computer:

```bash
{{skills}}
```

For one project, run it in that project with `--project` at the end. Run it again to bring in a newer version: it replaces the skills whose names start with `fraction`, and leaves the rest alone.

## Ask for one

Say what you want, and the agent picks the skill. In Claude Code you can also type its name.

```text
/fraction-page An orders page for the packing team. They open it at 8:00
to see what has to leave today.
```

## What they can run

| Command | What it does |
|---|---|
| `init` | Sets a project up in one go |
| `add` | Copies components in, and never replaces a file someone changed unless told to |
| `brand` | Puts a brand on |
| `check` | Reads the code, and finds what steps outside the system |
| `measure` | Opens a running page and measures it |
| `sample` | Reads the colours, fonts and corners of a site |
| `mcp` | The MCP server |

`measure` and `sample` need Chrome and Node 22. They open a browser with nothing signed in, and change nothing. They are for the web: a React Native app is checked by eye.

## Skill or MCP server?

They do the same jobs, so use one. The skills suit Claude Code. The MCP server suits Cursor and anything else that speaks MCP, and has the same steps under `get_job`.

## Have they been tried?

Nine fresh agents have. Six built screens with the first skill: a billing page, a marketing page, an orders page, workspace settings and two React Native screens. Three took on larger jobs: a salon's bookings page in its own brand, an old interface moved over with its tests, and a project checked for drift. What they stumbled on is fixed. The skills for small screens, access, movement and awkward content have not had a test of their own, and none has been used on a real product.
