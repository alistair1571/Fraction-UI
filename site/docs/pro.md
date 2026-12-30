# Fraction Pro

{{free}} components are free under the MIT licence. The other {{pro}}, and six of the skills, come with Fraction Pro.

## What is in each

| | Free | Pro |
|---|---|---|
| Components | {{free}} | All {{all}} |
| Whole parts of a page | {{freeblocks}} | All {{blocks}} |
| Charts | {{freecharts}} | All {{charts}} |
| Skills | The main one, the audit and the stress test | Also: a whole page, a brand, moving from another kit, small screens, access and movement |
| Tokens, theming, MCP server and command line | Yes | Yes |
| Licence | MIT | The [Fraction Pro licence](docs-licence.html) |

Every Pro component has its page, its props and a working preview open to all. Only the source needs a key. The free ones never depend on a Pro one, so nothing you build with them stops working.

[Pricing](pricing.html) has the plans.

## Your licence key

The key is on the page you see after paying, and in the email that follows. Save it once on each computer.

```bash
{{key}} fr_your_key
```

That checks it, and keeps it in `~/.config/fraction/key`, outside your projects. For a server or CI, put it in `FRACTION_KEY`, as a secret. Never write the key into a file that goes into git, or into code that runs in a browser.

A team shares one key, among up to 10 people.

## Add a Pro component

It is the same command as for a free one.

```bash
{{add}} . DataTable
```

Agents do the same through `add_components`. With no key, the agent is told that the component is Pro. It should then offer a free one, or ask you, and not copy it from its page.

For the Pro skills, run the skills command again after you save the key.

```bash
{{skills}}
```

## With the shadcn command

Tell shadcn where Pro components are, once in each project. This goes in `components.json`:

```json
{
  "registries": {
    "@fraction-pro": {
      "url": "{{site}}/pro/r/{name}.json",
      "headers": { "Authorization": "Bearer ${FRACTION_KEY}" }
    }
  }
}
```

Put `FRACTION_KEY` in `.env.local`, and keep that file out of git.

```bash
npx shadcn@latest add @fraction-pro/data-table
```

## If you lose the key

Go to [your account](account.html) and give the email you bought with. A link comes by email. It opens your key, your receipts and your plan, with no password to remember.

If the key got out, replace it there. The old one stops at once, so save the new one on each computer.

## When a plan ends

What you added to your projects stays yours to use, in those projects and in new versions of them. A yearly plan that ends stops new downloads and updates. A lifetime plan does not end.
