---
name: fraction-check
description: Check how well a project keeps to Fraction, and say what has drifted. Use when the user asks "is our UI consistent", "audit the design", "review the interface" or "what is off", before a release, or when several people or agents have built screens. It checks the set-up, the code and the running pages, compares the pages with each other, and gives one short ranked list.
---
# Check a project

{{skill}}

This job finds and ranks. It changes nothing unless the user also asked for fixes.

## 1. The set-up and the code

```bash
node <skill>/scripts/check.mjs <project folder>
```

- `set-up` lines come first: while one is there, much of the rest follows from it.
- "Files differ from this version" means that somebody edited a component, or that the copy is old. Compare the file with the one in `<skill>/assets/components`. It changes every screen, so it goes near the top of the report. If the team relies on it, Fraction lacks something. If it is a matter of taste, it goes back, or into the brand file where that can say it. Ask which.
- Read every allowed exception. Is its reason true? The script believes whatever is written there, so look the props up on the component's page.
- Search `<skill>/references/catalogue.md` for the names you meet. Do not read it all for this job.

## 2. The running pages

Measure the three to six pages that people use most, and not every page there is. Two at a time at most, so that the computer keeps up.

```bash
node <skill>/scripts/measure.mjs <address> --out /tmp/check/orders
```

It opens pages in a clean browser that is signed in to nothing. For pages behind a sign-in, ask the user how they run the app with sample data. Do not ask for a password.

## 3. What happens when people press

`measure.mjs` presses only Tab unless told to, so the worst faults are out of its sight. For each page, read what every handler and link does in the code, and press the safe ones if you have a browser tool:

- Does each link lead to a page that exists?
- After saving: is it said that it worked, and only when it did? And when it fails?
- Does the page change to match the message?
- Can a deletion be undone, or is it asked about first?
- Is a sentence or a figure worked out from the data, or typed in as if it were?

## 4. The pages beside each other

No script does this part. Open the 1280 pictures one after another, then the 360 ones, and write down each thing that is done in two ways:

- the width of the page and where the content starts
- where the main action is, and what it is called
- how a page is titled, and how you get back
- how a list shows its status, dates and money
- the words: Delete or Remove, Customer or Client

For each, say which way is right for this product. It is usually the one used most. If they are even, it is the one that uses Fraction's component.

## 5. Is it any good?

A page can break no rule and still be poor. For each page: is it plain within three seconds what it is for? Does one thing lead? Is there anything on it that nobody would miss? Would the words fit another company? See What gives generated design away in `<skill>/SKILL.md`.

## 6. Report

One list, worst first, at most fifteen lines. Each says where, what a person meets, and what to do. Put the same fault on ten pages in one line.

| | Where | What people meet | What to do |
|---|---|---|---|
| Stops people | `/checkout`, phone | The Pay button is under the cookie bar | Give the page room at the bottom |
| Misleads | `/bookings` | It says Marked as paid, and the badge stays To pay | Change the booking, then say so |
| Slows them | Every list | Dates are written in three ways | Use "12 March" everywhere |
| Looks off | `/team` | Hard-coded grey, 14 places | `ink-muted` |

End with the one thing to do first, what is good and should stay, and what you could not check.
