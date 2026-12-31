import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';

beforeEach(() => {
  window.localStorage.clear();
  delete document.documentElement.dataset.theme;
});

const RICH_CSV = [
  'date,description,category,subcategory,amount',
  '2026-12-01,Sueldo diciembre,income,salario,3000000',
  '2026-12-05,Arriendo,basic,housing,900000',
  '2026-12-20,Cena Navidad,wish,food,120000',
  '2027-01-01,no tiene costo,basic,none,0',
  '2027-01-05,Claro Movil,basic,internet,42500',
  '2027-01-08,Gasolina,basic,motorbike,60000',
  '2027-01-10,Cine,wish,food,35000',
  '2027-01-15,Sueldo enero,income,salario,3500000',
  '2027-01-25,SP500,investing,stocks,341500',
].join('\n');

function makeCsvFile(content: string, name = 'finanzas.csv'): File {
  return new File([content], name, { type: 'text/csv' });
}

function dropCsv(target: HTMLElement, file: File): void {
  fireEvent.drop(target, {
    dataTransfer: { files: [file], types: ['Files'] },
  });
}

async function renderLoaded(csv = RICH_CSV): Promise<void> {
  render(<App />);
  dropCsv(screen.getByTestId('csv-dropzone'), makeCsvFile(csv));
  await screen.findByRole('region', { name: /financial summary/i });
}

function summaryCard(label: string | RegExp): HTMLElement {
  const summary = screen.getByRole('region', { name: /financial summary|resumen financiero/i });
  return within(summary).getByText(label).closest('article') as HTMLElement;
}

function highlightCard(headingName: RegExp): HTMLElement {
  const heading = screen.getByRole('heading', { name: headingName });
  const card = heading.closest('article');
  if (!card) throw new Error('Highlight card missing');
  return card;
}

function bodyRows(): HTMLTableRowElement[] {
  const table = screen.getByRole('table');
  const tbody = table.querySelector('tbody');
  if (!tbody) throw new Error('Table tbody missing');
  return Array.from(tbody.querySelectorAll('tr'));
}

function rowTexts(): string[] {
  return bodyRows().map((row) => row.textContent ?? '');
}

function svgTexts(region: HTMLElement): string[] {
  return Array.from(region.querySelectorAll('text')).map((node) => node.textContent ?? '');
}

describe('Dashboard visibility around CSV upload ("upload and only show the info")', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('shows only upload + template before a CSV is loaded (no empty stats/charts/filters)', () => {
    render(<App />);

    expect(screen.getByTestId('csv-dropzone')).toBeInTheDocument();
    expect(screen.getByText(/don't have a csv/i)).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /financial summary/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Search')).not.toBeInTheDocument();
  });

  it('keeps the selected language in sync with all dashboard labels using a dropdown', async () => {
    await renderLoaded();

    const language = screen.getByRole('combobox', { name: 'Language' });
    expect(language).toHaveValue('en');
    expect(screen.getByRole('region', { name: 'Income and expenses by main category' })).toBeInTheDocument();
    expect(rowTexts()).toEqual(expect.arrayContaining([expect.stringContaining('Basic')]));

    await userEvent.selectOptions(language, 'es');

    const spanishLanguage = screen.getByRole('combobox', { name: 'Idioma' });
    expect(spanishLanguage).toHaveValue('es');
    expect(screen.getByText('Sube un CSV para ver tu resumen financiero en COP.')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Ingresos y gastos por categoría principal' })).toBeInTheDocument();
    expect(screen.getByLabelText('Categoría')).toBeInTheDocument();
    expect(rowTexts()).toEqual(expect.arrayContaining([expect.stringContaining('Esenciales')]));
    expect(svgTexts(screen.getByRole('region', { name: 'Ingresos y gastos por categoría principal' })))
      .toEqual(expect.arrayContaining(['Deseos', 'Inversiones', 'Ingresos']));

    await userEvent.selectOptions(spanishLanguage, 'en');
    expect(screen.getByRole('combobox', { name: 'Language' })).toHaveValue('en');
    expect(screen.getByText('Upload a CSV to load your financial summary in COP.')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Income and expenses by main category' })).toBeInTheDocument();
  });

  it('shows only the info dashboard after upload, hiding the dropzone and template', async () => {
    await renderLoaded();

    expect(screen.queryByTestId('csv-dropzone')).not.toBeInTheDocument();
    expect(screen.queryByText(/don't have a csv/i)).not.toBeInTheDocument();

    expect(screen.getByRole('region', { name: /financial summary/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /most expensive cost/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /highest income|most income/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /income and expenses by main category/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /income vs expenses by month/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Category')).toBeInTheDocument();
    expect(screen.getByLabelText('Month')).toBeInTheDocument();
    expect(screen.getByLabelText('Date')).toBeInTheDocument();
    expect(screen.getByLabelText('Search')).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /upload another csv/i })).toBeInTheDocument();
  });

  it('builds the dashboard from the uploaded CSV and shows its income and expense records', async () => {
    render(<App />);

    await userEvent.upload(
      screen.getByLabelText(/upload csv/i),
      makeCsvFile([
        'date,description,category,subcategory,amount',
        '2027-03-02,Consulting,income,work,1800000',
        '2027-03-04,Rent,basic,housing,700000',
        '2027-03-07,Books,wish,education,85000',
      ].join('\n')),
    );

    const summary = await screen.findByRole('region', { name: /financial summary/i });
    expect(within(summary).getByText('COP 1.800.000')).toBeInTheDocument();
    expect(within(summary).getByText('COP 785.000')).toBeInTheDocument();
    expect(within(summary).getByText('COP 1.015.000')).toBeInTheDocument();
    expect(rowTexts()).toEqual(expect.arrayContaining([
      expect.stringContaining('Consulting'),
      expect.stringContaining('Rent'),
      expect.stringContaining('Books'),
    ]));
    expect(screen.queryByTestId('csv-dropzone')).not.toBeInTheDocument();
    expect(screen.queryByText(/don't have a csv/i)).not.toBeInTheDocument();
  });

  it('lets the user upload a different CSV from the dashboard, replacing data and resetting filters', async () => {
    await renderLoaded();

    await userEvent.selectOptions(screen.getByLabelText('Category'), 'basic');
    expect(bodyRows()).toHaveLength(4);

    const secondCsv = [
      'date,description,category,subcategory,amount',
      '2027-02-01,Solo ingreso,income,none,1000000',
      '2027-02-02,Pan,basic,food,15000',
    ].join('\n');

    await userEvent.upload(screen.getByLabelText(/upload another csv file/i), makeCsvFile(secondCsv));

    await screen.findAllByText('Solo ingreso');
    expect(within(summaryCard('Income')).getByText('COP 1.000.000')).toBeInTheDocument();
    expect(within(summaryCard('Expenses')).getByText('COP 15.000')).toBeInTheDocument();
    expect(bodyRows()).toHaveLength(2);
    expect(screen.getByLabelText('Category')).toHaveValue('all');
    expect(screen.getByLabelText('Search')).toHaveValue('');
  });
});

describe('Summary charts (Recharts)', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('keeps the four-category Recharts chart first and full width', async () => {
    await renderLoaded();

    const categoryChart = screen.getByRole('region', { name: /income and expenses by main category/i });
    const charts = categoryChart.parentElement;
    expect(categoryChart).toHaveClass('chart-card--primary');
    expect(charts?.classList.contains('charts')).toBe(true);
    expect(charts?.firstElementChild).toBe(categoryChart);
    expect(categoryChart.querySelector('.recharts-responsive-container')).toHaveStyle({ width: '100%' });
    expect(categoryChart.querySelector('svg')).not.toBeNull();
    expect(categoryChart.querySelectorAll('.recharts-bar-rectangle')).toHaveLength(4);
    const categoryTicks = svgTexts(categoryChart);
    expect(categoryTicks).toContain('Basic');
    expect(categoryTicks).toContain('Wish');
    expect(categoryTicks).toContain('Investing');
    expect(categoryTicks).toContain('Income');
    expect(categoryChart.querySelectorAll('.recharts-bar-rectangle path')[3]).toHaveAttribute('fill', '#16a34a');

    const monthlyChart = screen.getByRole('region', { name: /income vs expenses by month/i });
    expect(monthlyChart.querySelector('svg')).not.toBeNull();
    const monthTicks = svgTexts(monthlyChart);
    expect(monthTicks).toContain('2026-12');
    expect(monthTicks).toContain('2027-01');

    const dashboard = categoryChart.closest('.dashboard');
    const summary = screen.getByRole('region', { name: /financial summary/i });
    expect(dashboard).not.toBeNull();
    expect(
      Boolean(categoryChart.compareDocumentPosition(summary) & Node.DOCUMENT_POSITION_FOLLOWING),
    ).toBe(true);
  });

  it('opens a category review with a monthly spend chart and only the transactions table', async () => {
    await renderLoaded();

    const categoryChart = screen.getByRole('region', { name: /income and expenses by main category/i });
    fireEvent.click(categoryChart.querySelectorAll('.recharts-bar-rectangle')[0]);

    expect(window.location.pathname).toBe('/category/basic');
    expect(screen.getByRole('heading', { name: /category review: basic/i })).toBeInTheDocument();
    const curve = screen.getByRole('region', { name: /spending by month/i });
    expect(curve.querySelector('.recharts-line-curve')).not.toBeNull();
    const monthlyDots = curve.querySelectorAll('.recharts-line-dots circle');
    expect(monthlyDots).toHaveLength(2);
    expect(Number(monthlyDots[0].getAttribute('cy'))).toBeLessThan(
      Number(monthlyDots[1].getAttribute('cy')),
    );

    expect(screen.getAllByRole('table')).toHaveLength(1);
    expect(screen.queryByRole('columnheader', { name: /monthly amount/i })).not.toBeInTheDocument();
    const transactionsTable = screen.getByRole('table');
    expect(transactionsTable).toHaveTextContent('Arriendo');
    expect(transactionsTable).toHaveTextContent('Claro Movil');
    expect(screen.getByRole('region', { name: 'Transactions' })).toHaveTextContent('COP 1.002.500');

    await userEvent.click(screen.getByRole('button', { name: /back to dashboard/i }));
    expect(window.location.pathname).toBe('/');
    expect(screen.getByRole('region', { name: /income and expenses by main category/i })).toBeInTheDocument();
  });

  it('opens the income review and charts income separately by month', async () => {
    await renderLoaded();

    const categoryChart = screen.getByRole('region', { name: /income and expenses by main category/i });
    fireEvent.click(categoryChart.querySelectorAll('.recharts-bar-rectangle')[3]);

    expect(window.location.pathname).toBe('/category/income');
    expect(screen.getByRole('heading', { name: /category review: income/i })).toBeInTheDocument();
    const curve = screen.getByRole('region', { name: /spending by month/i });
    expect(curve.querySelector('.recharts-line-curve')).not.toBeNull();
    expect(curve.querySelectorAll('.recharts-line-dots circle')).toHaveLength(2);
    expect(screen.getByRole('region', { name: 'Transactions' })).toHaveTextContent('COP 6.500.000');
    expect(screen.getByRole('table')).toHaveTextContent('Sueldo diciembre');
    expect(screen.getByRole('table')).toHaveTextContent('Sueldo enero');
  });

  it('opens a category review directly from its category URL', async () => {
    window.history.pushState({}, '', '/category/wish');
    window.localStorage.setItem('financecode:last-uploaded-transactions', JSON.stringify([
      { id: '1', date: '2027-01-10', description: 'Cine', category: 'wish', subcategory: 'food', amount: 35000 },
    ]));

    render(<App />);

    expect(screen.getByRole('heading', { name: /category review: wish/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/category/wish');
    expect(screen.getAllByRole('table')[0]).toHaveTextContent('COP 35.000');
  });

  it('lets the user pick a month and see the transactions for that month in a category review', async () => {
    await renderLoaded();

    const categoryChart = screen.getByRole('region', { name: /income and expenses by main category/i });
    fireEvent.click(categoryChart.querySelectorAll('.recharts-bar-rectangle')[0]);

    const monthPicker = await screen.findByLabelText('Month');
    const transactionsRegion = screen.getByRole('region', { name: 'Transactions' });

    expect(within(transactionsRegion).getByText('Arriendo')).toBeInTheDocument();
    expect(within(transactionsRegion).getByText('Claro Movil')).toBeInTheDocument();

    await userEvent.selectOptions(monthPicker, '2027-01');

    expect(within(transactionsRegion).queryByText('Arriendo')).not.toBeInTheDocument();
    expect(within(transactionsRegion).getByText('Claro Movil')).toBeInTheDocument();
    expect(within(transactionsRegion).getByText('Gasolina')).toBeInTheDocument();
    expect(within(transactionsRegion).getByText('no tiene costo')).toBeInTheDocument();
    expect(within(transactionsRegion).getByText(/Total:\s*COP 102\.500/)).toBeInTheDocument();
  });

  it('places the month dropdown below the chart with an all-months option before the transactions', async () => {
    await renderLoaded();

    const categoryChart = screen.getByRole('region', { name: /income and expenses by main category/i });
    fireEvent.click(categoryChart.querySelectorAll('.recharts-bar-rectangle')[0]);

    const chart = screen.getByRole('region', { name: /spending by month/i });
    const lineChart = chart.querySelector('.category-detail__line-chart') as HTMLElement;
    const monthPicker = await screen.findByLabelText('Month');
    const transactionsTable = screen.getByRole('table');

    expect(lineChart).not.toBeNull();
    expect(Boolean(lineChart.compareDocumentPosition(monthPicker) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(Boolean(monthPicker.compareDocumentPosition(transactionsTable) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(within(monthPicker).getByRole('option', { name: /all months/i })).toBeInTheDocument();
    expect(within(monthPicker).getAllByRole('option')).toHaveLength(3);

    await userEvent.selectOptions(monthPicker, '2027-01');
    expect(screen.getByRole('region', { name: 'Transactions' })).toHaveTextContent('COP 102.500');
    expect(screen.getByRole('region', { name: 'Transactions' })).toHaveTextContent('Claro Movil');

    await userEvent.selectOptions(monthPicker, 'all');
    const transactionsRegion = screen.getByRole('region', { name: 'Transactions' });
    expect(within(transactionsRegion).getByText('Arriendo')).toBeInTheDocument();
    expect(within(transactionsRegion).getByText('Claro Movil')).toBeInTheDocument();
    expect(transactionsRegion).toHaveTextContent('COP 1.002.500');
  });

  it('updates the charts when filters change', async () => {
    await renderLoaded();

    await userEvent.selectOptions(screen.getByLabelText('Month'), '2026-12');

    const monthlyChart = screen.getByRole('region', { name: /income vs expenses by month/i });
    const monthTicks = svgTexts(monthlyChart);
    expect(monthTicks).toContain('2026-12');
    expect(monthTicks).not.toContain('2027-01');
  });

  it('filters to that month’s expenses when an expense bar is clicked', async () => {
    await renderLoaded();

    const monthlyChart = screen.getByRole('region', { name: /income vs expenses by month/i });
    const bars = monthlyChart.querySelectorAll('.recharts-bar-rectangle');
    fireEvent.click(bars[2]);

    expect(screen.getByLabelText('Month')).toHaveValue('2026-12');
    expect(screen.getByLabelText('Category')).toHaveValue('expenses');
    expect(bodyRows()).toHaveLength(2);
    expect(rowTexts().join(' ')).toContain('Arriendo');
    expect(rowTexts().join(' ')).toContain('Cena Navidad');
    expect(rowTexts().join(' ')).not.toContain('Sueldo diciembre');
    expect(within(summaryCard('Expenses')).getByText('COP 1.020.000')).toBeInTheDocument();
  });
});

describe('Highlights: most expensive cost and highest income', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('shows the biggest gasto and biggest income (ignoring income amounts for top expense)', async () => {
    await renderLoaded();

    const topExpense = highlightCard(/most expensive cost/i);
    expect(topExpense).toHaveTextContent('Arriendo');
    expect(topExpense).toHaveTextContent('COP 900.000');
    expect(topExpense).toHaveTextContent('2026-12-05');

    const topIncome = highlightCard(/highest income|most income/i);
    expect(topIncome).toHaveTextContent('Sueldo enero');
    expect(topIncome).toHaveTextContent('COP 3.500.000');
    expect(topIncome).toHaveTextContent('2027-01-15');
  });

  it('recalculates highlights for filtered rows and shows fallbacks when one side is empty', async () => {
    await renderLoaded();

    await userEvent.selectOptions(screen.getByLabelText('Category'), 'basic');

    expect(highlightCard(/most expensive cost/i)).toHaveTextContent('Arriendo');
    expect(highlightCard(/most expensive cost/i)).toHaveTextContent('COP 900.000');
    expect(highlightCard(/highest income|most income/i)).toHaveTextContent(/no income/i);

    await userEvent.selectOptions(screen.getByLabelText('Category'), 'income');

    expect(highlightCard(/most expensive cost/i)).toHaveTextContent(/no expenses/i);
    expect(highlightCard(/highest income|most income/i)).toHaveTextContent('Sueldo enero');
  });
});

describe('Filters: category, month, date, text search, and clear', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('filters by category and updates summary, transaction count, and table', async () => {
    await renderLoaded();

    await userEvent.selectOptions(screen.getByLabelText('Category'), 'basic');

    expect(within(summaryCard('Income')).getByText('COP 0')).toBeInTheDocument();
    expect(within(summaryCard('Expenses')).getByText('COP 1.002.500')).toBeInTheDocument();
    expect(within(summaryCard('Balance')).getByText('COP -1.002.500')).toBeInTheDocument();
    expect(bodyRows()).toHaveLength(4);
    expect(rowTexts().join(' ')).not.toContain('Sueldo enero');
  });

  it('filters by month while keeping all months selectable in the dropdown', async () => {
    await renderLoaded();

    await userEvent.selectOptions(screen.getByLabelText('Month'), '2026-12');

    expect(within(summaryCard('Income')).getByText('COP 3.000.000')).toBeInTheDocument();
    expect(within(summaryCard('Expenses')).getByText('COP 1.020.000')).toBeInTheDocument();
    expect(within(summaryCard('Balance')).getByText('COP 1.980.000')).toBeInTheDocument();
    expect(bodyRows()).toHaveLength(3);
    expect(screen.getByRole('option', { name: /january 2027/i })).toBeInTheDocument();
  });

  it('filters by a specific date', async () => {
    await renderLoaded();

    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2027-01-05' } });

    expect(bodyRows()).toHaveLength(1);
    expect(rowTexts()[0]).toContain('Claro Movil');
    expect(within(summaryCard('Expenses')).getByText('COP 42.500')).toBeInTheDocument();
  });

  it('searches text across descriptions and subcategories like food or motorbike', async () => {
    await renderLoaded();

    await userEvent.type(screen.getByLabelText('Search'), 'motorbike');
    expect(bodyRows()).toHaveLength(1);
    expect(rowTexts()[0]).toContain('Gasolina');
    expect(within(summaryCard('Expenses')).getByText('COP 60.000')).toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText('Search'));
    await userEvent.type(screen.getByLabelText('Search'), 'FOOD');
    expect(bodyRows()).toHaveLength(2); // Cena Navidad and Cine both have subcategory food

    await userEvent.clear(screen.getByLabelText('Search'));
    await userEvent.type(screen.getByLabelText('Search'), 'no tiene');
    expect(bodyRows()).toHaveLength(1);
    expect(highlightCard(/most expensive cost/i)).toHaveTextContent('COP 0');
    expect(highlightCard(/highest income|most income/i)).toHaveTextContent(/no income/i);
  });

  it('shows an empty state when nothing matches and resets everything with Clear filters', async () => {
    await renderLoaded();

    await userEvent.selectOptions(screen.getByLabelText('Category'), 'basic');
    await userEvent.type(screen.getByLabelText('Search'), 'zzzz-no-match');

    expect(bodyRows()).toHaveLength(0);
    expect(screen.getByText(/no transactions match/i)).toBeInTheDocument();
    expect(highlightCard(/most expensive cost/i)).toHaveTextContent(/no expenses/i);

    await userEvent.click(screen.getByRole('button', { name: /clear filters/i }));

    expect(screen.getByLabelText('Category')).toHaveValue('all');
    expect(screen.getByLabelText('Month')).toHaveValue('all');
    expect(screen.getByLabelText('Date')).toHaveValue('');
    expect(screen.getByLabelText('Search')).toHaveValue('');
    expect(bodyRows()).toHaveLength(9);
    expect(within(summaryCard('Income')).getByText('COP 6.500.000')).toBeInTheDocument();
    expect(within(summaryCard('Expenses')).getByText('COP 1.499.000')).toBeInTheDocument();
  });
});

describe('Sorting transactions (most expensive / highest income / dates)', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('sorts newest first by default and supports highest amount, lowest amount, and oldest first', async () => {
    await renderLoaded();

    expect(bodyRows()[0].cells[0]).toHaveTextContent('2027-01-25');

    const sortSelect = screen.getByLabelText('Sort by');

    await userEvent.selectOptions(sortSelect, 'amount-desc');
    expect(rowTexts()[0]).toContain('Sueldo enero');
    expect(rowTexts()[rowTexts().length - 1]).toContain('no tiene costo');

    await userEvent.selectOptions(sortSelect, 'amount-asc');
    expect(rowTexts()[0]).toContain('no tiene costo');
    expect(rowTexts()[rowTexts().length - 1]).toContain('Sueldo enero');

    await userEvent.selectOptions(sortSelect, 'date-asc');
    expect(bodyRows()[0].cells[0]).toHaveTextContent('2026-12-01');
    expect(bodyRows()[bodyRows().length - 1].cells[0]).toHaveTextContent('2027-01-25');
  });
});


describe('Dark mode on dashboard', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('uses dark mode by default and keeps the dashboard interactive when toggled', async () => {
    await renderLoaded();

    expect(document.documentElement.dataset.theme).toBe('dark');

    await userEvent.click(screen.getByRole('button', { name: 'Theme' }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(screen.getByRole('region', { name: /financial summary/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /income and expenses by main category/i })).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText('Category'), 'basic');
    expect(bodyRows()).toHaveLength(4);
  });
});describe('Dashboard language switch', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('translates dashboard controls and highlight labels to Spanish after upload', async () => {
    await renderLoaded();

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'es');

    expect(screen.getByRole('heading', { name: /gasto más caro/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /ingreso más alto/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /limpiar filtros/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Buscar')).toBeInTheDocument();
    expect(screen.getByLabelText('Categoría')).toBeInTheDocument();
  });
});

describe('Dark mode on dashboard', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('uses dark mode by default and keeps the dashboard interactive when toggled', async () => {
    await renderLoaded();

    expect(document.documentElement.dataset.theme).toBe('dark');

    await userEvent.click(screen.getByRole('button', { name: 'Theme' }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(screen.getByRole('region', { name: /financial summary/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /income and expenses by main category/i })).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText('Category'), 'basic');
    expect(bodyRows()).toHaveLength(4);
  });
});
