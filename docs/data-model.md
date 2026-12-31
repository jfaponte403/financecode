# Data model & CSV contract

> **Status: confirmed schema (2026-12-30, updated for COP + subcategories).** Headers `date,description,category,subcategory,amount`, `basic`/`wish`/`investing` gasto categories plus `income`, positive integer COP amounts (`0` allowed), and both ISO and Spanish dates were confirmed by the user. Real-data check: all 262 rows of the user's `2026 Finance Tracker.xlsx` (`ALL IN ONE` sheet) convert and parse with 0 skipped rows.

## CSV as database

The `.csv` file is the single source of truth. It is read-only in v1; the app never writes to it.

### Canonical columns

| Column | Type | Required | Meaning |
| --- | --- | --- | --- |
| `date` | ISO `YYYY-MM-DD` or Spanish `d mmm yyyy` (`1 ene 2027`) | yes (header + valid value) | Transaction date, normalized to ISO `YYYY-MM-DD` |
| `description` | string | yes (header) | Human-readable label / payee (e.g. `no tiene costo`, `Claro Movil`) |
| `category` | `basic` \| `wish` \| `investing` \| `income` | yes (header + valid value) | Main category. `basic`, `wish`, `investing` are the three gasto categories; `income` is ingreso |
| `subcategory` | string | yes (header); cell may be blank | Free-text subcategory such as `food` or `motorbike`; blank defaults to `none` |
| `amount` | non-negative integer | yes (header + valid value) | Cash in COP (e.g. `30000`, `0` allowed). Positive — never negative |

Example (matches the downloadable `example.csv` template):

```csv
date,description,category,subcategory,amount
2027-01-01,no tiene costo,basic,none,0
2027-01-01,no tiene costo,basic,none,30000
2027-01-05,Claro Movil,basic,internet,42500
2027-01-07,Comida,wish,food,35000
2027-01-08,Gasolina,basic,motorbike,60000
2027-01-10,SP500,investing,none,341500
2027-01-15,Sueldo,income,none,5000000
```

Mapping the user's original comma example `no tiene costo, basic, none, 30000, 1 ene 2027` into canonical column order (`date` first):
`2027-01-01,no tiene costo,basic,none,30000` (and `2027-01-01,no tiene costo,basic,none,0` for the zero-cost row).

### Header validation

- Required columns: `date`, `description`, `category`, `subcategory`, `amount` (extra columns ignored).
- Headers match after trimming, lowercasing, and stripping UTF-8 BOM, so `Date` / ` date ` work. Canonical headers stay English.
- Missing required columns (including `subcategory`) → return `invalid-headers` with missing/found/expected lists.

### Formatting & row rules

- UTF-8 BOM, CRLF or LF line endings, and quoted commas (via PapaParse) are supported.
- **Dates:**
  - ISO `YYYY-MM-DD` must be a real calendar date (`2027-02-30` rejected).
  - Spanish `d mmm yyyy` accepts `ene, feb, mar, abr, may, jun, jul, ago, sep, oct, nov, dic` case-insensitively, optional `.` after the month (e.g. `jun.`), flexible spaces; normalized to ISO. Invalid dates like `29 feb 2027` (non-leap) or `31 feb 2027` are rejected.
- **Categories:** trimmed + lowercased; `basic`, `wish`, `investing`, `income` accepted (plus `basico` → `basic` alias for legacy spreadsheet rows). Unknown/blank categories skip the row (never coerced to a default).
- **Amounts:** non-negative COP integers only (regex `^\d+(\.0+)?$` so `30000` and `42500.0` pass; negative `-30000`, decimals `30000.50`, symbols `$30000`, and thousands separators `1,000` are skipped). `0` is valid (zero-cost items).
- **Subcategory:** trimmed; empty cell becomes `'none'`. Casing preserved.
- Any skipped row's 1-based CSV line number (header = line 1) is recorded in `skippedRows`.

## TypeScript domain types

```ts
export type MainCategory = 'basic' | 'wish' | 'investing';
export type Category = MainCategory | 'income';

export type Transaction = {
  id: string;
  date: string; // ISO 'YYYY-MM-DD'
  description: string;
  category: Category;
  subcategory: string;
  amount: number; // non-negative integer in COP
};

export type Summary = {
  income: number; // sum of amounts where category === 'income'
  expenses: number; // sum of amounts where category in basic | wish | investing
  balance: number; // income - expenses
  count: number;
  byCategory: Record<MainCategory, number>; // { basic, wish, investing }
};
```

## Derived calculations & display

- `income` = sum of `amount` for `category === 'income'`
- `byCategory.basic` / `wish` / `investing` = sums per gasto category
- `expenses` = `byCategory.basic + byCategory.wish + byCategory.investing`
- `balance` = `income - expenses`
- `count` = `transactions.length`
- Display formatting: `formatCOP(value)` → `COP 30.000` (`es-CO` grouping, 0 decimals, `COP` prefix). Summary cards show Income, Expenses, Balance, Transactions plus the three main gasto categories (Basic, Wish, Investing).
