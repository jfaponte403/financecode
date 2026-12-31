# Architecture

## Stack (proposed, confirm during Phase 1)

| Layer | Choice | Reason |
| --- | --- | --- |
| UI | React 19 | Requested by user |
| Language | TypeScript (strict) | Requested by user |
| Build/dev | Vite | Fast, minimal config, standard for React + TS |
| Package manager | Yarn 1.x (`yarn.lock`) | User runs `yarn dev`; add deps with `yarn add` |
| CSV parsing | PapaParse | Handles quoting, delimiters, BOM, and headers reliably; avoids hand-rolled CSV bugs |
| Styling | Plain CSS / CSS modules | Keeps v1 lightweight; no component library |
| Charts | Recharts | User-specified library; category and monthly comparison charts |

## Data flow

1. **Source:** a user-uploaded `File` via `<input type="file" accept=".csv,text/csv">`, read as text (no bundled default CSV).
2. **Parse:** CSV parser converts text into raw string records (header row → keys).
3. **Normalize & validate:** normalize header casing/whitespace, coerce types, validate rows, collect row-level errors without crashing the whole file.
4. **Domain model:** `Transaction[]` in memory (immutable).
5. **Derive:** pure functions compute summary metrics and category totals from `Transaction[]`.
6. **Render:** React components receive typed props; summary cards, largest expense/income, charts, filters, and table derive from the currently filtered records. Uploading another file replaces the in-memory dataset.

Everything runs in the browser. Derived values should be computed with pure functions (easy to unit test), not stored in duplicated state.

## Proposed folder layout

```
financecode/
├── README.md
├── docs/                     # LLM-facing project context (this folder)
├── src/
│   ├── main.tsx              # entry point
│   ├── App.tsx               # home route (/ and /home), layout + composition
│   ├── App.test.tsx          # use-case tests
│   ├── styles.css            # global CSS / theme tokens
│   ├── test/setup.ts         # jest-dom matchers + RTL cleanup
│   ├── data/
│   │   ├── csvLoader.ts      # read uploaded File via FileReader + parse
│   │   ├── csvSchema.ts      # header validation + row normalization (PapaParse)
│   │   └── templateCsv.ts    # example CSV + data URI for download
│   ├── domain/
│   │   ├── types.ts          # Transaction, Summary, LoadResult
│   │   └── calculations.ts   # pure summary/filter/sort functions
│   ├── i18n/
│   │   └── translations.ts   # en/es dictionaries and Translations type
│   └── components/
│       ├── CsvUploader.tsx   # implemented
│       ├── CsvTemplate.tsx   # implemented (example + download link)
│       ├── SummaryCards.tsx  # implemented
│       ├── Dashboard.tsx     # summary, highlights, charts, filters, and table
│       ├── SummaryCards.tsx  # income/expense/balance/count and category totals
│       └── CsvUploader.tsx   # upload/drop control
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

Adjust this layout if the user supplies a different structure — update this doc when you do.

## Module boundaries

- `src/data/*` is the **only** place that knows about CSV format, delimiters, and headers.
- `src/domain/*` has **no** CSV or React dependency — pure TypeScript.
- `src/components/*` receive already-typed data, callbacks, and `t: Translations`; they do not parse or fetch.
- `src/i18n/translations.ts` holds all user-facing copy for `en` and `es`; add keys to both dictionaries together.
- `App.tsx` orchestrates loading state (`idle | loading | ready | error`), language state (`en | es`), and passes derived data down.

## Error handling

- No CSV uploaded yet → empty/welcome state prompting upload.
- Unreadable CSV → friendly error state with retry/upload option.
- Invalid headers → list the expected columns and the ones found.
- Individual bad rows → proposed: report count and row numbers; skip invalid rows rather than failing silently (policy to confirm).
