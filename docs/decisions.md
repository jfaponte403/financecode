# Architecture Decision Records (ADRs)

Append-only log of decisions. Supersede a decision by adding a new ADR that references the old one, rather than rewriting history.

---

## ADR-001 — React + TypeScript, Vite toolchain

- **Date:** 2026-12-30
- **Status:** Accepted (user-specified stack; Vite confirmed and scaffolded)
- **Context:** User requested React with TypeScript for a simple app.
- **Decision:** Use React + TypeScript with Vite for dev/build. TypeScript strict mode.
- **Consequences:** Fast local dev, standard ecosystem, no backend runtime. Vite choice to be confirmed at Phase 1.

## ADR-002 — CSV file as the database

- **Date:** 2026-12-30
- **Status:** Accepted (user-specified)
- **Context:** User described the app as reading a `.csv` (database) and loading info from it; simplicity is a priority.
- **Decision:** Treat a CSV file as the single data source, parsed at runtime in the browser. No DB server, no migrations, no API.
- **Consequences:** Zero setup for the user; limited to what fits in one file; no concurrent writes or editing in v1. Revisit if user later asks for persistence/editing.

## ADR-003 — Client-side only for v1

- **Date:** 2026-12-30
- **Status:** Proposed
- **Context:** The CSV is local and the app is meant to be simple.
- **Decision:** All parsing, validation, and aggregation run client-side; no server or authentication.
- **Consequences:** Works as a static site; because the file is uploaded locally, financial data never leaves the browser and no CSV is committed to the repo.

## ADR-004 — Use a real CSV parser (PapaParse) instead of `split(',')`

- **Date:** 2026-12-30
- **Status:** Proposed
- **Context:** Financial CSVs commonly contain quoted descriptions with commas, BOMs, and varied line endings.
- **Decision:** Use PapaParse (or equivalent battle-tested parser) in `src/data/`.
- **Consequences:** One small dependency in exchange for correct parsing and fewer edge-case bugs.

## ADR-005 — Read-only v1

- **Date:** 2026-12-30
- **Status:** Proposed
- **Context:** Scope is "load info from CSV", not "manage a ledger".
- **Decision:** v1 displays loaded data; it does not edit or write CSV back.
- **Consequences:** Simpler data flow; avoids file-write/browser permission complexity. Can be revisited via a new ADR if editing is requested.

## ADR-006 — Upload-only CSV, English canonical schema, summary + table + filters UI

- **Date:** 2026-12-30
- **Status:** Accepted (confirmed by user)
- **Context:** Needed to pin down the input contract and first UI before writing code.
- **Decision:**
  - CSV is supplied only via user file upload; no bundled/default CSV file.
  - Canonical headers: `date,description,category,amount`; ISO dates; dot decimals; signed amounts.
  - First UI: summary cards + transaction table + filters/search.
- **Consequences:** No alias mapping or sample database in v1; category breakdown and charts are deferred.

## ADR-007 — Mandatory ESLint, TDD, and use-case-driven features

- **Date:** 2026-12-30
- **Status:** Accepted (user-specified)
- **Context:** User requires a linter, test-driven development, and a workflow where each feature starts from a use case they provide.
- **Decision:**
  - ESLint + `typescript-eslint` + `eslint-plugin-react-hooks`; `yarn lint` and `yarn typecheck` must pass cleanly.
  - Vitest + React Testing Library; Red → Green → Refactor on every feature/fix, no production code before a failing test.
  - For each feature, the user gives a use case → derive test cases from it → verify tests fail → implement → verify tests + lint + typecheck.
- **Consequences:** Slightly slower start per feature, but the suite documents the use cases and guards regressions. Ambiguous use cases must be clarified with the user before writing tests. See [conventions.md](conventions.md#development-workflow-mandatory).

## ADR-008 — Recharts for charts

- **Date:** 2026-12-30
- **Status:** Accepted (user-specified)
- **Context:** User wants charts in the app and specified Recharts as the library.
- **Decision:** Use Recharts for all chart components; installed as a project dependency. Charts are implemented from future use cases via TDD.
- **Consequences:** React-native charting (no wrapper around a different chart engine); chart components will consume typed `Transaction[]` / derived data from `src/domain/`.

## ADR-009 — Yarn as the package manager

- **Date:** 2026-12-30
- **Status:** Accepted (user-specified)
- **Context:** User wants to run the app with `yarn dev`.
- **Decision:** Yarn 1.x with `yarn.lock` is the only package manager. Scripts are invoked as `yarn dev`, `yarn test`, `yarn lint`, `yarn typecheck`, `yarn build`. `packageManager: "yarn@1.22.22"` is set in `package.json`; `package-lock.json` is not used.
- **Consequences:** New dependencies must be added with `yarn add` / `yarn add -D`; lockfile is `yarn.lock`.

## ADR-010 — In-repo EN/ES translation dictionaries (no i18n library)

- **Date:** 2026-12-30
- **Status:** Accepted (use case 3)
- **Context:** User wants to switch the home UI between English and Spanish, and the app should stay simple.
- **Decision:** Keep a typed `translations` record (`en`, `es`) in `src/i18n/translations.ts`; pass `t: Translations` as a prop to components. English is the default; no external i18n dependency or locale routing.
- **Consequences:** Adding copy requires updating both dictionaries in the same change; TypeScript enforces key parity via the `Translations` type. CSV column names stay in English regardless of UI language.

## ADR-011 - COP schema with gasto categories (basic, wish, investing), income, and subcategory

- **Date:** 2026-12-30
- **Status:** Accepted (confirmed by user; supersedes the header list and signed-amount rule of ADR-006)
- **Context:** User tracks finances in `2026 Finance Tracker.xlsx` (`Date`, `Thing`, `Category`, `Money` in COP) and wants the CSV template to store that structure: gastos split into `basic`, `wish`, `investing`, plus a `subcategory` field and COP amounts.
- **Decision:**
  - Canonical headers: `date,description,category,subcategory,amount` (`date` first per user choice; English names per ADR-010).
  - `category` is an enum: `basic`, `wish`, `investing` (the 3 gasto main categories) and `income` (4th category for ingresos, matching the user's spreadsheet). `category` determines income vs gasto, not the sign of `amount`.
  - `subcategory` is a new CSV column (user said "row", confirmed column via their 5-value example); free text like `food` or `motorbike`, defaulting to `none` when blank.
  - `amount` is a non-negative integer in COP (`0` allowed for zero-cost items; negatives/decimals skipped). Template includes both `2027-01-01,no tiene costo,basic,none,0` and `2027-01-01,no tiene costo,basic,none,30000`.
  - Dates accept ISO `2027-01-01` and Spanish `1 ene 2027` on upload, normalized to ISO; template displays ISO.
  - Display formats money in COP (`formatCOP`, e.g. `COP 30.000`) and shows per-category totals for Basic, Wish, Investing.
- **Consequences:** Old 4-column / signed-amount CSVs no longer load (header validation reports `subcategory` missing). Legacy category values like `Basic ` and `Basico` normalize cleanly.
