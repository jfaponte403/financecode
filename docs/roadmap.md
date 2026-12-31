# Roadmap

Phased build order for LLMs picking up the project. Complete phases in order; check off items and update `docs/README.md` when the current state changes. Every implementation step follows the mandatory **lint + TDD + use-case** workflow in [conventions.md](conventions.md#development-workflow-mandatory): the user supplies a use case → write failing tests → implement → verify `yarn test`, `yarn lint`, and `yarn typecheck`.

## Phase 0 — Documentation ✅

- [x] Root `README.md`
- [x] `docs/README.md` (LLM entry point)
- [x] `docs/product.md`, `architecture.md`, `data-model.md`, `conventions.md`, `decisions.md`, `roadmap.md`

## Use cases (TDD log)

| # | Use case | Tests | Status |
| --- | --- | --- | --- |
| 1 | On `/` or `/home`, show a drag-and-drop / file-picker box to upload a `.csv` and load the financial summary | `src/App.test.tsx` (5 tests) | ✅ done |
| 2 | On `/`, provide a CSV example/template (expected columns + downloadable `example.csv`) when the user has no CSV | `src/App.test.tsx` (2 tests) | ✅ done |
| 3 | On home, switch UI language between English and Spanish | `src/App.test.tsx` (2 tests) | ✅ done |
| 4 | CSV template & parser support `date,description,category,subcategory,amount` in COP (`basic`, `wish`, `investing` gastos + `income`, `subcategory` like `food`/`motorbike`/`none`, `0` and `30000` examples, Spanish or ISO dates) and show summary in COP split by the 3 gasto categories | `src/App.test.tsx`, `src/data/csvSchema.test.ts`, `src/data/templateCsv.test.ts`, `src/domain/calculations.test.ts` | ✅ done |

## Phase 1 — Confirm inputs & scaffold ✅

Use case 5 is complete: after upload, replace the upload screen with loaded totals, category breakdown, largest expense/income, charts, category/month/date/search filters, and the transaction table. See `src/App.dashboard.test.tsx`.

- [x] Confirm CSV delivery, schema, and first UI with the user (see [docs/README.md](README.md#confirmed-with-the-user-2026-12-30)).
- [x] Scaffold Vite + React + TS, strict TS.
- [x] Configure ESLint + `typescript-eslint` + `eslint-plugin-react-hooks` and `lint` / `lint:fix` scripts.
- [x] Configure Vitest + React Testing Library and `test` / `test:watch` scripts.
- [x] Add PapaParse (CSV parser) and Recharts (charts, user-specified).

## Phase 2 — Data layer (TDD)

- [x] Implement header validation + row normalization (`src/data/csvSchema.ts`), driven by use case 1 tests.
- [x] Implement CSV upload reader (`src/data/csvLoader.ts`) reading the user's `File` via `FileReader`.
- [x] Implement domain types and pure summary calculation (`src/domain/types.ts`, `calculations.ts`).
- [x] Unit tests for CSV edge cases: malformed rows/values, quoted commas, BOM, CRLF, Spanish/ISO dates, invalid categories (`src/data/csvSchema.test.ts`).

## Phase 3 — UI (TDD)

For each component, write a failing component test from the user's use case before implementing it:

- [x] App shell with empty / ready / error states and `/` + `/home` routes.
- [x] CSV upload control (`CsvUploader.tsx`).
- [x] Summary cards (income, expenses, balance, count).
- [x] CSV example + downloadable template on `/` (use case 2).
- [x] EN/ES language switch on home (use case 3).
- [x] Filters: category, month, exact date, text search, sort by date/amount.
- [x] Transaction table based on filtered/sorted rows.
- [x] Charts with Recharts: expense totals by category and income vs expenses by month.
- [x] Largest expense and largest income highlights.
- [ ] Basic responsive styling polish.

## Phase 4 — Polish & verify

- [x] `yarn test`, `yarn lint`, `yarn typecheck`, and `yarn build` all clean.
- [ ] Manual check with a realistic CSV including edge cases.
- [ ] Update README "Getting started" with real commands and CSV upload instructions.
- [ ] Update docs maintenance log.

## Out of scope unless requested

Budgets, editing/exporting CSV, backend, auth, multi-file imports, bank sync. (Charts are in scope, using Recharts.)
