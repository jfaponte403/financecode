# Dashboard design

## Home dashboard hierarchy

- The main category chart is the first chart shown after the dashboard toolbar.
- It spans the full available dashboard width and uses a responsive Recharts container.
- It shows Basic, Wish, Investing, and Income together. Expense bars use blue; income uses green.
- The monthly income and expense chart follows the main category chart. Clicking a monthly expense bar filters the dashboard to that month's expenses.
- Summary cards, transaction highlights, filters, and the transaction table follow the charts.

The dashboard tests in `src/App.dashboard.test.tsx` protect the main chart's first position, full-width class, responsive chart container, and all four category labels. Keep those assertions aligned with this hierarchy when changing the dashboard.

## Persistence

After a CSV loads successfully, the parsed transactions are stored in localStorage under `financecode:last-uploaded-transactions`. On the next app load, the saved transactions restore the dashboard preview. Invalid saved data is discarded.
