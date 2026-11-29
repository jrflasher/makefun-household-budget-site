# HearthBudget — Household Budget Planner

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) [![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/jrflasher/makefun-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) [![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/jrflasher/makefun-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HearthBudget is a household budget planner that **runs fully offline** in a web browser — on a desktop and on a phone, straight from its own files. No build step, no server, no network calls: open `app/index.html` and it just works.

Built as an entry for the [make.fun household budget site bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457).

## What it does

- **Dashboard** — income, expenses, balance left and savings rate for the month, a 6-month cash-flow chart, a spending-by-category donut, per-category budget progress, recent transactions, and the fixed bills expected next month.
- **Transactions** — add, edit and delete income and expenses, with search and category/type filters. Every change is saved instantly.
- **Budgets** — a monthly limit per category with progress bars, over-budget warnings, and one-click editing.
- **Reports** — a 3-month trend, top categories, and plain-language insights ("Groceries is your biggest cost this month").
- **Your data stays yours** — everything is stored in the browser's localStorage. Export a JSON backup, import it back, or reset to the demo household at any time.
- **Offline by design** — zero external URLs, zero libraries, zero fonts fetched. The charts are hand-rolled canvas, the demo data is baked in.

The demo household is "The Rivera Household" with six months of realistic seed data (June–November 2026).

## How to run

No build step and no dependencies — just Node.js 22.18+ if you want the dev server.

**Option 1 — open the file directly:**

Open `app/index.html` in Chrome (desktop or phone). That is the whole install.

**Option 2 — local server:**

```sh
node serve.ts
```

then open http://localhost:8080

## Screenshots

| Dashboard | Transactions |
| --- | --- |
| ![Dashboard](screenshots/1-dashboard.jpg) | ![Transactions](screenshots/2-transactions.jpg) |

| Budgets | Dashboard on a phone |
| --- | --- |
| ![Budgets](screenshots/3-budgets.jpg) | ![Phone](screenshots/4-dashboard-phone.jpg) |

## Development notes

- `main.ts` builds the make.fun submission output (`out/dossier.json` plus copies of `app/` and `screenshots/`):

  ```sh
  MAKEFUN_OUTPUT_DIR=out node main.ts
  ```

- `vendor/makefun-frontend.ts` is copied unchanged from the competition kit.
- `shots.json` lists the four screenshots used for judging.

## License

MIT — see [LICENSE](LICENSE).
