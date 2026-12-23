# Financial Plan

A household financial planning app. One HTML file, no build step, no
framework, no dependencies to install. Open it in a browser and it runs.

**[Live demo](https://financial-planner-publicdemo.vercel.app)** — loaded with fictional
data. Edit anything; it saves to your browser and nothing you type leaves it.
*Settings → Export JSON* downloads the plan and *Import JSON* loads one back.

---

## The interface

| | Interface | File | Tag |
|---|---|---|---|
| **V3** | White cards on a warm paper ground, Inter Tight, Lucide icons, light and dark themes that follow the system or a choice under *Settings → Appearance*, each spending band in one colour wherever it appears, red kept for what needs attention | [`demo.html`](demo.html) | — |
| **V2** | Modernist: Archivo, square corners, rules rather than boxes | — | [`v2`](../../releases/tag/v2) |

V1, the original navy-and-moss interface, is no longer carried here.

---

## What it does

Six tabs, each fed by the others so a figure is entered once and flows
everywhere it matters. A year picker in the masthead governs all of them but
net worth: everything that resets in January — pay, the budget, the tax
picture, card credits used — is kept per calendar year, a new year opens from
the last one's shape on January 1, and a closed year stays as its record.
Next year is listed too, before it opens, so its tax rates and thresholds and
its limits can go in as they are published; January 1 opens it with them.
Years before the plan began hold just the headline figures of the return as
filed, with state tax as the total across every state filed in. Each screen
shows the figures; how one is worked out sits behind an info button beside
it. A figure typed in from somewhere else carries where it came from and the
day it was last checked, and turns amber once that is more than a month ago.
Every × offers its row back for a few seconds, so a slip is a click to undo.

**Dashboard** — net income, savings rate, fixed-cost share and a ribbon
showing where every dollar goes against 50/60/10/30 guardrails, plus charts
for the federal bracket the next dollar falls in (with the all-in marginal
rate broken into its pieces) and what net worth is actually made of. A cash
flow Sankey traces gross pay through taxes, 401k and deductions to each
spending band, by the month, the year or share of gross; tap a ribbon or a
block to trace it, and on a narrow phone it redraws as a stacked ledger. A
rail down the right ranks everything competing for attention and gives the
single most urgent item — a 401k short of the IRS limit or already over it,
a paystub that disagrees with itself, fixed costs through their ceiling, card
credits about to expire — the one red block on the page. The rest follow as a
list, each with the amount that would bring it back inside its band, along
with balances nobody has checked in a month and figures two tabs disagree
about. An alert can be dismissed; it speaks up again if its figures change.

**Income plan** — laid out for coming back to it once a month: where the
year stands, the one decision (the 401k rate), the one chore (a new paystub),
then take-home, the pay it rests on and what is saved, each chapter heading
saying whether anything is typed there. Per-paycheck take-home is built up
line by line: gross, 401k deferral, pre-tax deductions, tax, after-tax
deductions. Each person's latest paystub is entered once, laid out like the
stub itself — federal, California, FICA and CA SDI withholding per check and
year to date, the check's own gross, 401k so far, the stub's pay date, any
bonus still to come at the supplemental rates — and the 401k tracker and the
whole tax tab read it rather than asking again. The paychecks still to come
are worked out from the pay date and the pay schedule, so the count can't
drift from the stub it belongs to; where an employer's real pay calendar is
known, the stub also rolls forward through the paydays since it was taken.
The stub is checked against itself and against the salary on file: year to
date a paycheck or more out of step with its pay date, a bonus marked the
wrong way, or a check's gross the salary on file can't explain is named,
with the numbers and where to fix it, before anything is built on it. Pay
that varies check to check is held to a band around the salary instead.
Pay is kept as the salary rates actually paid, each from the date of its
first paycheck, so a year with two raises is three runs of paychecks: annual
figures blend them while the monthly figure tracks the rate now in effect.
The withholding rate is derived from the stub, and payroll drifting from the
salary figures shows up as a number rather than a surprise. Includes a 401k
contribution recommender that works forward from what has already been
contributed, so its answer and the limit tracker can never contradict each
other. Payroll stops taking contributions at the IRS limit, so the
projection stops there too; only money already in past it is flagged as
over.

**Spending plan** — one flow of money, income first: fixed costs by category
with a configurable buffer for things you forget, then investing, savings, and
guilt-free spending as the remainder, each card handing what is left to the
next. Each section is measured against its guardrail band. Fixed costs fold
into their categories, each showing its monthly total until it is opened,
and a yearly cost is carried as its monthly share.

**Tax planning** — the answer first: what each return gives back or owes,
its effective rate, and how much of the SALT cap the year has used, pinned
while the rest is worked on. Under it a slider prices a sale before you make
it, a gain or a loss, short-term or long, working both returns again as it
moves. Then what is typed through the year:

- *Income* — realized gains by account, dividends and interest. A row can be
  marked as ordinary income, taxed like wages and kept out of the netting of
  gains against losses.
- *Estimated taxes paid* — the four due dates, moved off weekends and
  holidays, with safe harbor beside them. An amount is suggested only for a
  return projected to owe.
- *Deductions* — a card each for property tax, state tax, charitable giving,
  mortgage interest and the vehicle license fee: what the year should come
  to, what is paid, what is due next, and the tax it saves, found by working
  both returns again without it. Property tax is kept as its bills, ticked
  off an installment at a time, and donations as a list, folded by the day
  once it is long.

Every step of the calculation is folded at the foot of the tab: progressive
federal brackets, the preferential rate stacked on top of ordinary income,
NIIT, Additional Medicare, the floor under charitable deductions, California
computed separately with its own deduction rules, the SALT cap with its
phase-out, and California's high-income reduction of itemized deductions.
State and local tax counts in the year it is paid: what payroll withholds,
estimates by the day they were sent, installments by the day they were paid,
and CA SDI unless it goes to an employer's own voluntary plan. A marginal
rate re-runs the entire return with $1,000 more income, so it captures the
SALT phase-out rather than just quoting a bracket, alongside how far the
current bracket runs, and a plain-language walkthrough explains the whole
flow for anyone who does not work in this stuff.

*History* lays every year side by side: total income, deductions and total
tax (federal, with state stacked on top) as bars, the effective tax rate and
deductions as a share of income as lines, and a table with the filed returns
as filed and this year as projected. Tap a year to open it. *Setup*, behind
the gear, holds only the rates, brackets and thresholds.

**Card benefits** — recurring credits tracked per card across months,
quarters and halves, with full-year credits taking a dollar amount so partial
use is recorded. Marks what closed unused, and surfaces what expires soonest
on the dashboard.

**Net worth** — balances to update first, each with the day it was last
checked, then debt beside the balance sheet it is subtracted in, with the
total logged from there and charted over time; drag or tap along the line for
the value on any date and the change since the reading before.

---

## Design notes

**One JSON blob, not a schema.** The whole plan is a single object. Adding a
tab never requires a migration, and the sync layer never changes.

**Every figure is derived.** Change a salary and the tax tab, dashboard and
spending plan all move. Where two tabs do hold the same thing for different
reasons — the spending plan budgets a year of property tax, the tax tab
counts each installment by the day it was paid — the dashboard says so when
they disagree.

**Statutory parameters are data, not code.** Brackets, standard deductions,
SALT thresholds, NIIT and surtax rates all live in editable fields under
the tax tab's Setup, with the ones that change every January marked so it is
obvious what to update. When a new year's figures are published you type them
in — no new build required. The IRS 401k limit is kept per year and typed on
the income plan; a new year starts from the published figure where the file
knows it, and from the year before's where it doesn't.

**Structure encodes the arithmetic.** Running totals render as flow lines,
rate detail as fixed-width tables, so a tax calculation reads the way a
return does rather than as a wall of rows.

---

## Running your own copy

The demo saves to your browser and stops there. To share one plan across
devices and people, add a database.

1. Create a free [Supabase](https://supabase.com) project.
2. Run [`supabase-setup.sql`](./supabase-setup.sql) in the SQL editor,
   replacing the two placeholder email addresses first. That file documents
   what it builds and why, and carries the recipes for restoring an earlier
   version.
3. Create user accounts under Authentication → Users, one per person, with
   *Auto Confirm User* switched on. Sign-in is email and password; there is no
   emailed link to go missing.
4. Paste your project URL and anon key into the top of the HTML file:

   ```js
   const SUPABASE_URL      = "https://yourproject.supabase.co";
   const SUPABASE_ANON_KEY = "eyJ...";
   ```

5. Rename the file `index.html`, put `manifest.json` and the icon files beside
   it, and deploy the
   folder anywhere static — Vercel, Netlify, GitHub Pages. On Vercel this is a
   drag and drop; there is no build step.
6. In Supabase, set **Authentication → URL Configuration → Site URL** to the
   deployed address.

Then add it to the Dock (Chrome: Install page as app) or a phone Home Screen
(Safari: Add to Home Screen) and it behaves like a native app.

Leave those two values blank and it stays a self-contained local file.

To have stubs roll forward on an employer's real pay calendar, add it to
`PAY_RULES` in the script: the comment above it gives both shapes, fixed days
of the month or every second week from a known payday. The demo's two people
are paid one way each.

**On the anon key being public:** that is how Supabase is designed to work.
Access is enforced by row-level security in the database, which checks the
signed-in account's email against an allowlist. Someone who finds the URL
gets a sign-in screen and nothing else. The `service_role` key is the one
that must never appear in a published file.

---

## Sharing behaviour

Both people edit one plan. Saves are debounced about a second after typing
stops. The app polls every 45 seconds for the other person's changes and
pulls them in, without interrupting an edit in progress. A save only lands on
the version it was made against; if someone else saved in between, this
device's edits are merged over the newer copy (whatever only one side changed
is kept; where both changed the same value, the device saving wins) and it
tries again. Every save snapshots the previous state to a history table, so a
bad overwrite is recoverable.

With no connection the app keeps working. *Continue offline* holds edits on
the device, the sync light says they are waiting, and they upload when the
connection returns — asking first if the shared plan moved on meanwhile.

---

## Files

| File | Purpose |
|---|---|
| `demo.html` | The app, with fictional data and no database. What the live demo serves. |
| `supabase-setup.sql` | Database schema, access rules, and recovery recipes. Safe to publish. |
| `manifest.json` | Metadata, so it installs as an app on macOS and iOS. |
| `icon.svg`, `favicon.svg`, `favicon.ico`, `apple-touch-icon*.png`, `icon-*.png`, `favicon-*.png` | The app icon, at the sizes iOS, Android and browsers ask for. Regenerate from `brand/` with `node buildkit/makeicons.js .` (macOS) |
| `brand/` | The icon pack: full-bleed, rounded and macOS masters, the header mark, and the macOS `.icns` with its iconset |
| `.gitignore` | Blocks the deployable file, which carries keys and real data, from ever being committed. |

---

## Not included

No bank connections. This is a planning tool — it models what should happen,
not a ledger of what did. Transaction sync means paying for an aggregator and
maintaining connections that break; commercial apps do that job better. The
two pair well: plan here, track actuals elsewhere.

Nothing here is tax or financial advice. The tax engine is a planning model
built from published figures and does not handle AMT, and a CPA has the final
word on any return.
