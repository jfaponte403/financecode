# financecode

A simple, client-side **finance tracker** that reads an uploaded `.csv` file as its database and shows financial information from it (totals, transactions, filters, highlights, and charts).

**Demo:** https://financecode.vercel.app/

> **Status:** CSV upload, dashboard, filters, and charts are implemented. See [docs/roadmap.md](docs/roadmap.md) for remaining work and [docs/README.md](docs/README.md) for project context.

## Stack

- **React** + **TypeScript**
- **Vite** for dev server / builds
- **CSV file** as the data source (no backend, no database server)

## How it works

1. The user uploads a `.csv` file that holds the financial records (the "database").
2. The app parses and validates the CSV into typed in-memory records.
3. The UI replaces the upload screen with the loaded information: income, expenses, balance, category totals, largest expense and income, charts, and a transaction table.
4. Category, month, exact date, and text search filters update the totals, highlights, charts, and table together. Users can upload another CSV to replace the current in-memory data.

Expected CSV shape (confirmed — see [docs/data-model.md](docs/data-model.md) for the full contract):

```csv
date,description,category,subcategory,amount
2027-01-01,no tiene costo,basic,none,0
2027-01-01,no tiene costo,basic,none,30000
2027-01-07,Comida,wish,food,35000
2027-01-08,Gasolina,basic,motorbike,60000
2027-01-10,SP500,investing,none,341500
2027-01-15,Sueldo,income,none,5000000
```

- `category`: `basic`, `wish`, `investing` (the three gasto categories) or `income`.
- `subcategory`: free text like `food` or `motorbike`, or `none` (blank defaults to `none`).
- `amount`: positive integer in **COP** (`0` allowed); gasto vs income comes from `category`, not the sign.
- `date`: `YYYY-MM-DD` (shown in template) or Spanish `1 ene 2027` (both accepted on upload).

## Getting started

```bash
yarn install
yarn dev
```

Open `/` or `/home`, then drag and drop a `.csv` file (or click **Choose CSV**) to load your financial summary. Don't have a file? Use the on-page example to download `example.csv`. Switch between English and Spanish with the **Español / English** button.

Quality checks (all must pass):

```bash
yarn test
yarn lint
yarn typecheck
yarn build
```

Development follows **TDD**: each feature starts with a failing test derived from a use case. See [docs/conventions.md](docs/conventions.md).

## CI and deployment

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs `yarn test`, `yarn lint`, `yarn typecheck`, and `yarn build` on every push to `master`. Only if all of those pass does the `deploy` job deploy production to Vercel (`https://financecode.vercel.app/`). Automatic Vercel Git deployments for `master` are disabled in `vercel.json` so a failing CI run never ships.

To enable the deploy job, add these repository secrets in **GitHub → Settings → Secrets and variables → Actions**:

| Secret | Where to get it |
| --- | --- |
| `VERCEL_TOKEN` | [Vercel Account Tokens](https://vercel.com/account/tokens) (project-scoped token recommended) |
| `VERCEL_ORG_ID` | `orgId` in `.vercel/project.json` after running `vercel link` locally |
| `VERCEL_PROJECT_ID` | `projectId` in `.vercel/project.json` after running `vercel link` locally |

If any secret is missing, CI still passes and the deploy step is skipped with a warning.

## Documentation

All project context lives in [`docs/`](docs/README.md) so future LLMs can pick up work without re-asking for background:

| Doc | What it covers |
| --- | --- |
| [docs/README.md](docs/README.md) | **Start here** for LLMs: current state, reading order, rules, open questions |
| [docs/product.md](docs/product.md) | Goal, scope, user stories, non-goals |
| [docs/architecture.md](docs/architecture.md) | Stack, data flow, folder layout, module boundaries |
| [docs/data-model.md](docs/data-model.md) | CSV schema, parsing/validation rules, TypeScript types |
| [docs/conventions.md](docs/conventions.md) | Mandatory lint + TDD + use-case workflow, code style, naming |
| [docs/decisions.md](docs/decisions.md) | Architecture decision records (ADRs) |
| [docs/roadmap.md](docs/roadmap.md) | Phased build plan and progress checklist |

## Confirmed decisions

- **CSV delivery:** file upload only (no bundled database file).
- **CSV format:** English headers `date,description,category,subcategory,amount`, COP integer amounts (`0` allowed), categories `basic`/`wish`/`investing` (gastos) + `income`, ISO or Spanish (`1 ene 2027`) dates.
- **First UI:** summary cards + transaction table + filters/search.
- **Charts:** Recharts shows expenses by category and income vs. expenses by month.
- **Package manager:** Yarn (`yarn dev`, `yarn.lock`).
- **Languages:** English (default) and Spanish, switchable on the home page.
- **CSV template:** example shown and downloadable on `/` for users without a CSV.

Remaining open questions are tracked in [docs/README.md](docs/README.md#open-questions).
