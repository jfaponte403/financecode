# Conventions

## Development workflow (mandatory)

These rules apply to every code change in this project. They are not optional.

### 1. Use a linter

- **ESLint + `typescript-eslint`** (+ `eslint-plugin-react-hooks`) is the linter, configured at the project root.
- **Package manager: Yarn** (`yarn.lock`, Yarn 1.x). Use `yarn add` / `yarn add -D` for dependencies; never generate a `package-lock.json`.
- Scripts in `package.json`: `yarn lint` (check) and `yarn lint:fix` (autofix safe issues).
- Run `yarn lint` and `yarn typecheck` before declaring any task done; fix all errors and warnings introduced by the change.
- Do not add `eslint-disable` comments to hide problems; fix the underlying code instead.
- Rule of thumb: lint + typecheck must pass cleanly, just like the test suite.

### 2. TDD — tests first, always

- **Vitest** (+ React Testing Library for components) is the test runner; scripts: `yarn test` and `yarn test:watch`.
- Follow **Red → Green → Refactor** for every feature or bug fix:
  1. **Red:** write a test that expresses the desired behavior and run it — confirm it fails for the right reason (missing implementation, not a broken test setup).
  2. **Green:** write the minimum code needed to make the test pass; run the full suite.
  3. **Refactor:** clean up naming/structure while keeping all tests green.
- No production code is written before a failing test exists for it.
- Keep tests close to the code (`*.test.ts` / `*.test.tsx` alongside the module or in `src/__tests__/`).
- Test behavior, not implementation details: assert on outputs, rendered text, and user-visible effects.
- Do not skip or delete failing tests to get a green build; fix the code (or clarify the requirement with the user).

### 3. Use-case-driven feature workflow

The user provides a **use case** for each feature. For every new feature, follow this exact sequence:

1. **Read the use case** and restate the expected behavior as concrete test cases (happy path + relevant edge cases).
2. **Create the tests first** from that use case — unit tests for `src/data/` and `src/domain/`, component tests for UI behavior.
3. **Run the tests and confirm they fail (Red)** — this validates that the tests actually cover the use case.
4. **Implement the minimum code** to satisfy the use case (Green).
5. **Run tests, lint, and typecheck** — all must pass.
6. **Refactor** if needed, re-running all checks.
7. **Update `docs/`** if the feature changes the CSV contract, architecture, or scope, and add an entry to the `[Maintenance log](README.md#maintenance-log)`.

If a use case is ambiguous, ask the user before writing tests rather than guessing and encoding a wrong assumption into the suite.

## TypeScript

- `strict: true` in `tsconfig.json`; avoid `any`, prefer `unknown` + narrowing.
- Explicit return types on exported functions; infer simple local variables.
- `type` for data shapes, `interface` only when extension/implementation is needed.
- Pure functions in `src/domain/`; no side effects, no React imports there.

## React

- Function components + hooks only; no class components.
- Props typed explicitly (`type Props = { ... }`); no `React.FC` unless needed.
- Components are presentational where possible; data loading/parsing lives in `src/data/` and is orchestrated from `App.tsx`.
- Keys in lists must be stable (`transaction.id`), never array index if rows can be reordered.

## Naming

- Files: `kebab-case.ts` / `kebab-case.tsx` for modules and components; `kebab-case.test.ts(x)` for tests.
- Functions/variables: `camelCase`; types/components: `PascalCase`; constants: `UPPER_SNAKE_CASE`.
- CSV canonical columns stay `snake_case` to match the file format.

## Styling

- Plain CSS with custom properties for colors/spacing in `src/styles/`.
- Responsive by default: summary cards wrap, table scrolls horizontally on narrow screens.
- No inline styles except for dynamic values (e.g. bar widths).

## Test focus areas for this app

- `src/data/csvSchema.ts` and `src/data/csvLoader.ts`: valid CSV, missing/variant headers, BOM, CRLF, quoted commas, malformed rows, empty file.
- `src/domain/calculations.ts`: income, expenses, balance, count, filters, sorting, negative/positive amounts.
- Components: upload flow, summary rendering, filtering behavior, error/empty states.

## Documentation upkeep

Any change to the CSV contract, stack, folder layout, or product scope must update the matching doc in `docs/` and the `[Maintenance log](README.md#maintenance-log)` in `docs/README.md`.
