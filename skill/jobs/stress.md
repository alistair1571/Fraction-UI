---
name: fraction-stress
description: Test a page with the worst content it will meet, such as long names, no data, thousands of rows, huge numbers, other languages, slow loading and failed requests. Use when the user says "test the edge cases", "what if the name is long" or "make it production ready", or when a page has only been seen with neat sample data. It finds what breaks and fixes the page, not the data.
---
# Try it with the worst content

{{skill}}

A page drawn with "Jane Smith" and "£40" has not been tested. This job puts real trouble through it.

## 1. The quick pass

```bash
node <skill>/scripts/measure.mjs <address> --only stress,layout
```

It makes all words 40% longer, as translation does, and the text twice as large, on a phone and on a wide screen. Look at its `long-words` and `large-text` pictures.

## 2. The real pass

Find where the page gets its data, and give it these through the sample data, a story or a test. Never write test rows to a real database, and never change a live service.

| Kind | Try |
|---|---|
| Nothing | An empty list. A person with no photo, no surname, no address |
| One | One row, one point on the chart, one item in a menu |
| Many | 500 rows, 40 tags on one thing, 12 people on one task |
| Long | A name of 60 letters with no space, a title of three lines, an email of 50 |
| Numbers | 0, −£1,204.50, £12,480,000.00, 0.004%, a count of 9,999 |
| Dates | Today, last year, 29 February, midnight, someone in another time zone |
| Languages | German for length, Arabic for direction, Japanese for line breaks |
| Hostile | `<b>hi</b>` and `O'Neil & Sons` as names. They are shown as written |
| Slow | Three seconds for every request |
| Failed | An error, no connection, a sign-in that ran out |
| Changed | Someone else deleted it while you had it open |

You need not try all of them. Choose the eight that are most likely for this product, and say which you left out.

For each, look at the page and ask: can people still read it, still tell things apart, and still do what they came for?

## 3. Fix the page

- **Long words**: let them wrap to two lines first. Shorten with … only where the whole can be opened or read elsewhere.
- **Many**: `Pagination`, a filter, or "and 34 more". Decide by what people do with them.
- **Nothing**: `EmptyState` with the first thing to do. For a part of a page, often leave the part out.
- **Numbers**: `numeric`, right-aligned in columns, and rounded where the pennies do not matter.
- **Slow**: `Skeleton` at the size of what comes. A button that was pressed shows `loading`.
- **Failed**: `Alert` where the content would be, with what happened and Try again. Keep what the person typed.
- **Changed**: say so in words, and offer the way back.

Fix the kind of fault and not the one example. If one name breaks a row, every row like it needs the change.

## 4. Keep the trouble

Leave the awkward sample data in the project's tests or stories, so that the next change meets it too. Take any slow or failing switch out of the app itself.

## 5. Tell the user

What broke and is fixed, what still breaks and why, and what you did not try.
