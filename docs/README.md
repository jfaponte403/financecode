# Project context for future LLMs

> **Current implementation note (2026-12-30):** the dashboard is implemented, including category/month/date/text filters, sorting, the transaction table, largest expense/income highlights, and Recharts visualizations. The earlier phase notes below are historical and the roadmap is the current checklist. Run `yarn test`, `yarn lint`, `yarn typecheck`, and `yarn build` for verification. Vitest and Vite build scripts use `--configLoader runner` because the default esbuild config loader is blocked from reading a parent directory in this Windows workspace.

**Read this first.** This folder is the durable memory of `financecode`. Everything a new LLM session needs to understand the app, its constraints, and what has already been decided lives here — keep it up to date as the project evolves.

## Current state (2026-12-30)

- **Phase 0 — Docs: done.** Root `README.md` and this `docs/` set exist.
- **Phase 1 — Scaffold: done.** Vite + React 19 + TypeScript (strict), ESLint, Vitest + React Testing Library, PapaParse, Recharts.
- **Use case 1 — done (TDD):** on `/` and `/home`, a drag-and-drop / file-picker box uploads a CSV and displays the financial summary (income, expenses, balance, transaction count), with a clear error for invalid headers.
- **Use case 2 — done (TDD):** on `/`, users without a CSV see an example of the expected columns/rows and can download `example.csv`.
- **Use case 3 — done (TDD):** on home, users can switch the UI language between English (default) and Spanish.
- **Use case 4 — done (TDD):** CSV template and parser support `date,description,category,subcategory,amount` with `basic`/`wish`/`investing` gastos + `income`, free-text `subcategory` (`none` default), positive integer COP amounts (`0` allowed), ISO or Spanish dates (`1 ene 2027`), and summary cards in COP including the 3 gasto categories.
- Tests: 51 across the app, dashboard, and unit test files.
- **Not yet built:** skipped-row warnings and subcategory breakdown.
- **No real CSV in the repo** (upload-only by design). Not a git repository at workspace root (verify before assuming git history exists).

## One-paragraph summary

`financecode` is a deliberately simple personal finance tracker built with **React + TypeScript**. A **`.csv` file acts as the database**: the user uploads it, the app parses it into typed records, and loads/displays financial info (summary totals, transaction table, filters/search). No backend, no bundled database file, no external DB. Keep the app simple; do not introduce servers, auth, or heavy frameworks unless the user explicitly asks.

### Confirmed with the user (2026-12-30)

- **CSV delivery:** file upload only — no default/bundled CSV file.
- **CSV format (updated 2026-12-30, ADR-011):** English canonical headers `date,description,category,subcategory,amount`; dates `YYYY-MM-DD` or `1 ene 2027` (stored ISO); `category` in `basic | wish | investing | income`; `subcategory` free text (default `none`); `amount` positive integer COP (`0` allowed).
- **Currency:** Colombian pesos (COP) for values and display.
- **First UI:** summary cards (income, expenses, balance) + transaction table + filters/search.
- **Charts library:** Recharts (user-specified; charts themselves to be built from future use cases).
- **Package manager:** Yarn 1.x — run with `yarn dev`, add deps with `yarn add`. No `package-lock.json`.
- **UI languages:** English (default) and Spanish switchable on home; copy lives in `src/i18n/translations.ts`.
- **CSV help:** show example + downloadable `example.csv` on `/`.

## Reading order

1. [product.md](product.md) — what the app is and is not
2. [architecture.md](architecture.md) — stack, data flow, folder layout
3. [data-model.md](data-model.md) — the CSV contract and TypeScript types
4. [conventions.md](conventions.md) — how to write code in this repo
5. [decisions.md](decisions.md) — why things are the way they are
6. [roadmap.md](roadmap.md) — what comes next

## Golden rules for LLMs working here

- **Simplicity wins.** The user described this as "really simple". Prefer a small, readable solution over abstraction layers.
- **CSV is the source of truth.** Do not invent a backend, ORM, or state-management library for this version.
- **Keep docs and code in sync.** If you change the CSV schema, stack, or folder layout, update the relevant file in `docs/` in the same task.
- **Mark assumptions.** Anything not yet confirmed by the user is labelled *proposed* or *open question* — never present a guess as a settled requirement.
- **Ask before expanding scope.** New features (charts, editing, persistence beyond the CSV) should be confirmed first.
- Use **TypeScript strict mode**; no `any` in application code.
- **Use Yarn** (`yarn.lock`); never use `npm install` or commit a `package-lock.json`. Dev server: `yarn dev`; checks: `yarn test`, `yarn lint`, `yarn typecheck`, `yarn build`.
- **Use the linter** (ESLint + typescript-eslint). `yarn lint` and `yarn typecheck` must be clean before calling a task done.
- **Use TDD, no exceptions.** Every feature starts with a failing test (Red), then minimal implementation (Green), then Refactor. See [conventions.md](conventions.md#development-workflow-mandatory).
- **Features are use-case driven:** the user gives a use case → write tests from it → validate they fail → implement → verify tests + lint + typecheck. Ask if the use case is ambiguous instead of guessing.

## Open questions

Still unconfirmed (keep as assumptions until answered):

1. **Read-only vs editing:** should changes be written back to CSV? (Proposed: read-only for v1.)
2. **Bad-row policy:** skip invalid rows with a warning, or reject the whole file? (Currently skipping and recording line numbers in `skippedRows`; surfacing skipped-row warnings in UI is not built yet.)
3. **Subcategory breakdown / table:** show per-subcategory totals or transaction table next? (Main gasto category cards Basic/Wish/Investing are already shown.)

## Maintenance log

| Date | Change |
| --- | --- |
| 2026-12-30 | Removed the month-grouped "Spending by month" table from category review pages (chart + dropdown + individual transactions table remain); updated tests, docs, and styles. |
| 2026-12-30 | Moved the category review month dropdown below the spending chart, added the selected-month total next to it, shortened chart axis month labels, and updated dark-mode-aware styles plus a TDD test for the layout. |
| 2026-12-30 | Unified `.app` container `max-width` to `1120px` on all pages and Home states (removed the narrower `960px` base and `.app:has(.dashboard)` override), with TDD regression tests for computed `max-width`. |
| 2026-12-30 | Completed CSV dashboard flow: totals, category totals, largest expense/income, category and monthly charts, category/month/date/text filters, sorted transaction table, and upload replacement. Added an upload-to-dashboard regression test. Vitest and Vite build now use `--configLoader runner` to avoid esbuild's denied parent-directory access in this workspace. |
| 2026-12-30 | Initial context created (Phase 0 docs). |
| 2026-12-30 | Confirmed upload-only CSV, English canonical schema with dot decimals, and summary + table + filters UI. |
| 2026-12-30 | Added mandatory lint + TDD + use-case-driven feature workflow to `conventions.md` and LLM rules. |
| 2026-12-30 | Scaffolded Vite + React + TS, ESLint, Vitest/RTL, PapaParse, Recharts. Implemented use case 1 (drag-and-drop CSV upload + financial summary) test-first; all checks green. |
| 2026-12-30 | Switched to Yarn (`yarn.lock`, `yarn dev`). Implemented use cases 2 (CSV template/example) and 3 (EN/ES language switch) test-first; 9 tests green. |
| 2026-12-30 | Use case 4 (TDD): new CSV contract `date,description,category,subcategory,amount` for COP with `basic`/`wish`/`investing` gastos + `income`, `subcategory` (`none` default), non-negative integer COP amounts (`0` allowed), ISO + Spanish date parsing, COP summary cards incl. Basic/Wish/Investing breakdown. ADR-011 added. Exported user's Excel (262 rows) to `Downloads/2026-finance-tracker.csv` and verified 0 skipped rows. 21 tests, lint, typecheck, build green. |
