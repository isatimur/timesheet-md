# Timesheet JSON

One timesheet is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Any field not listed here is an error.

| Field | Required | Type | What it holds |
| --- | --- | --- | --- |
| `worker` | yes (not for `blank`) | object | `name` (required), `role`, `id`. Each up to 80 characters. |
| `client` | no | object | `name`, `reference`. The client or employer. |
| `period` | yes (not for `blank`) | object | `kind` (`week`, `fortnight` or `month`, default `week`), `start` (`YYYY-MM-DD`), `weekStart` (`mon` or `sun`, default `mon`). |
| `entries` | no | list | Up to 400 entries. See below. |
| `currency` | no | ISO 4217 code | Default `USD`. Sets the minor units: GBP 2, JPY 0, KWD 3. |
| `rate` | no | text or number | The hourly rate in major units, such as `"48.50"`. A rate with more decimals than the currency has is an error. |
| `rounding` | no | object | `increment` (1, 5, 6, 10, 15, 30 or 60 minutes) and `mode` (`nearest`, `up`, `down`; default `nearest`). Applies to each entry's worked time. |
| `overtime` | no | object | `dailyAfter` and/or `weeklyAfter` (hours), and `multiplier` (1 to 5, default 1.5). |
| `locale` | no | language tag | How dates and money print, such as `en-GB` or `de-DE`. Default is `lang`. |
| `title` | no | text | Replaces the default title. Up to 120 characters. |
| `notes` | no | text | Up to 600 characters. Blank lines start new paragraphs. |
| `blank` | no | true or false | Print an empty fill-in sheet. Needs no worker, period or entries. |
| `labels` | no | object | Replaces words on the sheet. Keys are in the list below. |
| `theme` | no | text | `office`, `payroll`, `studio`, `shift` or `ledger`. Default `office`. See [themes.md](themes.md). |
| `paper` | no | `a4` or `letter` | Default `a4`. Portrait. |
| `lang` | no | language tag | Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |
| `$schema` | no | URL | Lets editors check the file. |

## Entries

| Field | Required | What it holds |
| --- | --- | --- |
| `date` | yes | The day the entry starts, `YYYY-MM-DD`. Must fall inside the period. |
| `start`, `end` | yes | 24-hour `HH:MM`. When `end` is not after `start`, the entry runs past midnight and ends the next day. Equal times are an error. |
| `break` | no | Unpaid minutes inside the entry: `30` or `"0:30"`. Must be shorter than the entry. |
| `project`, `task` | no | Free text, up to 80 characters each. |
| `rate` | no | An hourly rate for this entry only. |

Entries that overlap, even by one minute, are an error. An entry that ends exactly when the next begins is fine.

## How the engine counts

1. Worked time is end minus start, minus the break. Rounding applies to that number, entry by entry.
2. Overtime is handled in time order. Within a day, minutes beyond `dailyAfter` hours are overtime. Within a week, regular minutes beyond `weeklyAfter` hours are overtime. Daily overtime does not count toward the weekly threshold.
3. Money is `minutes x rate / 60` for regular time and `x multiplier` for overtime, rounded half up to the currency's minor unit, per entry. Totals are sums of those whole numbers.
4. An overnight entry counts on the day it starts, for the day total and for overtime.
5. Weeks run Monday to Sunday unless `period.weekStart` is `sun`.

`node "ENGINE" totals timesheet.json` prints these numbers as JSON.

## Label keys

`titleWeek`, `titleFortnight`, `titleMonth`, `worker`, `workerId`, `role`, `client`, `reference`, `period`, `day`, `project`, `start`, `end`, `break`, `hours`, `overtime`, `rate`, `amount`, `dayTotal`, `total`, `byProject`, `byWeek`, `regular`, `regularPay`, `overtimePay`, `noProject`, `amountDue`, `notes`, `workerSignature`, `approvedBy`, `date`, `roundNearest`, `roundUp`, `roundDown`, `otDaily`, `otWeekly`, `overnight`.

The four rule labels use `{n}` (minutes), `{x}` (multiplier) and `{h}` (hours).

## Example

```json
{
  "worker": { "name": "Idris Okafor", "role": "Night security officer" },
  "client": { "name": "Harbourlight Facilities Ltd" },
  "period": { "kind": "fortnight", "start": "2026-03-02" },
  "currency": "USD",
  "rate": "21.50",
  "rounding": { "increment": 15, "mode": "nearest" },
  "overtime": { "dailyAfter": 8, "weeklyAfter": 40, "multiplier": 1.5 },
  "entries": [
    { "date": "2026-03-02", "start": "21:00", "end": "07:00", "break": 45, "project": "North gate" }
  ],
  "theme": "shift"
}
```
