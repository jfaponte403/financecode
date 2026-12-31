# Dashboard design

## Layout width

- The `.app` page container uses a single `max-width: 1120px` everywhere (Home upload screen, Home dashboard, category review pages, and not-found pages), so navigating or loading/clearing a CSV never changes the container width.

## Home dashboard hierarchy

- The main category chart is the first chart shown after the dashboard toolbar.
- It spans the full available dashboard width and uses a responsive Recharts container.
- It shows Basic, Wish, Investing, and Income together. Expense bars use blue; income uses green.
- The monthly income and expense chart follows the main category chart. Clicking a monthly expense bar filters the dashboard to that month's expenses.
- Clicking any bar in the main category chart opens `/category/{category}` (for example, `/category/basic` or `/category/income`). Category review pages show a Recharts line chart of each month's amount (not a cumulative curve), followed by a month dropdown (including an "All months" option) with the total for the selected period, and a table of the individual transactions for the selected month.
- Summary cards, transaction highlights, filters, and the transaction table follow the charts.

The dashboard tests in `src/App.dashboard.test.tsx` protect the main chart's first position, full-width class, responsive chart container, all four category labels, category navigation, monthly values, and grand total. Keep those assertions aligned with this hierarchy when changing the dashboard.

## Persistence

After a CSV loads successfully, the parsed transactions are stored in localStorage under `financecode:last-uploaded-transactions`. On the next app load, the saved transactions restore the dashboard preview. Invalid saved data is discarded.
