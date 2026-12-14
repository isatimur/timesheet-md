# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-14

First release.

### Added

- Agent skill `timesheet-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing hours, writes a JSON file, validates it, shows theme previews and renders the page.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `totals`, `pdf` and `themes`.
- Timesheets for a week, a fortnight or a month, with daily rows, totals per day, project and week, an overtime split, amounts and approval signature lines.
- Exact maths: minutes as integers, money in minor units, overnight shifts, rounding rules (nearest, up, down) and daily and weekly overtime.
- Validation of overlapping entries, breaks, dates outside the period and rates with too many decimals.
- A blank fill-in sheet (`blank` or `--blank`).
- Print-ready HTML for A4 and US Letter. The text shrinks to fit one page.
- Five themes: `office`, `payroll`, `studio`, `shift` and `ledger`.
- Labels you can override, so a sheet reads in the worker's language. Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.
