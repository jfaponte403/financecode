# Product overview

## Goal

A simple finance tracker that turns a `.csv` database into readable financial information. The user drops/points the app at their CSV and immediately sees where their money goes.

## Core idea

```
User uploads CSV (database)  →  parse + validate  →  typed records  →  UI (summary + table + filters)
```

The CSV is both the storage format and the input contract. There is no separate database server, no bundled database file, and no account system.

## Scope — v1 (confirmed)

- Upload a CSV file from the user's machine (drag-and-drop or file picker).
- Show an example of the expected CSV and a downloadable `example.csv` template on `/` for users without a file.
- Show headline numbers: total income, total expenses, net balance, transaction count.
- Switch UI language between English (default) and Spanish on the home page.
- Show the transaction table loaded from the CSV, with basic sort, category filter, and text search.
- Clear, non-technical error message when the CSV is missing or malformed.

### Deferred / optional (not confirmed for v1)

- Category breakdown grouping, date-range filter.
- Charts: **Recharts** displays expenses by main category and income vs. expenses by month; the charts respond to the active filters.

## Non-goals for v1

- Backend, API, authentication, multi-user sync.
- Editing/writing back to the CSV or bank integrations.
- Budgets, forecasts, investments, AI analysis. (Charts are in scope via Recharts.)
- Heavy UI component libraries or global state managers.

## User stories

- *As a user, I want to upload my CSV so I can see my transactions without a spreadsheet.*
- *As a user, I want to see my income, expenses, and balance at a glance.*
- *As a user, I want to filter transactions by category or search text so I can inspect specific spending.*
- *As a user, I want a clear error if my CSV columns don't match what the app expects.*

## Language & tone

The user writes prompts in English and Spanish. UI copy is **English by default** and switchable to Spanish on the home page (see `src/i18n/translations.ts`); code identifiers always in English.
