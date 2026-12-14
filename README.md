# timesheet-md

[![CI](https://github.com/isatimur/timesheet-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/timesheet-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/timesheet-md)](https://github.com/isatimur/timesheet-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/timesheet-md/)

Give your agent your hours, get a clean timesheet to print or send.

![A weekly timesheet in the office theme: boxed grid, day totals, project totals and signature lines](site/shots/office.jpg)

timesheet-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/timesheet-md/

## What it does

- Turns your hours into a small JSON file, and the JSON into one print-ready HTML page.
- Shows a row for every entry, totals per day, project and week, an overtime split, amounts and approval signature lines.
- Counts in whole minutes and minor currency units, so totals are exact. Rounding rules and overtime thresholds are tested.
- Handles shifts that cross midnight, and rejects entries that overlap.
- Prints a blank fill-in timesheet too.
- Ships five themes, each with its own type and layout.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Fits A4 and US Letter, always one page. Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/timesheet-md
/plugin install timesheet-md@timesheet-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/timesheet-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/timesheet-md render timesheet.json --out timesheet.html
```

## Ask your agent

> Make my timesheet for the week of 2 March for Brightwater Studio. Forty-eight pounds an hour, rounded to 15 minutes.

The skill will:

1. Ask for the hours and rules it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds, such as overlapping entries.
4. Show your hours in every theme, so you can pick one.
5. Render the page and open it for you to print.

The skill never guesses a rate or fills a gap in your hours.

## Themes

| | | | | |
| --- | --- | --- | --- | --- |
| ![Office theme](site/shots/office.jpg) **office**: boxed grid, heavy caps | ![Payroll theme](site/shots/payroll.jpg) **payroll**: green-bar line-printer paper | ![Studio theme](site/shots/studio.jpg) **studio**: serif and hairline rules | ![Shift theme](site/shots/shift.jpg) **shift**: hazard stripes | ![Ledger theme](site/shots/ledger.jpg) **ledger**: ruled ledger page |

More in [skills/timesheet-md/references/themes.md](skills/timesheet-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/timesheet-md.mjs <command>`. From anywhere, run `npx github:isatimur/timesheet-md <command>`.

```text
timesheet-md validate <timesheet.json>
timesheet-md render   <timesheet.json> [--theme office|payroll|studio|shift|ledger] [--paper a4|letter] [--blank] [--out timesheet.html]
timesheet-md preview  <timesheet.json> [--themes a,b] [--out previews.html]
timesheet-md totals   <timesheet.json>             # hours, overtime and amounts as JSON
timesheet-md pdf      <timesheet.html> [--out timesheet.pdf]    # only when Playwright is installed
timesheet-md themes
```

The input format is in [skills/timesheet-md/references/schema.md](skills/timesheet-md/references/schema.md) and [schema/timesheet-md.schema.json](schema/timesheet-md.schema.json). The examples in [examples/](examples/) are fictional: a design week, night shifts across midnight, a consulting month in German, a blank week, an Arabic week and a Japanese fortnight.

## Develop

Run `npm install` once. It fetches [skill-kit](https://github.com/isatimur/skill-kit), which runs the checks below.

```bash
npm test             # engine, maths, XSS, CLI and repo tests (node --test)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on one page (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
