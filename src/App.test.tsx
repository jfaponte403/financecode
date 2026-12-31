import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import './styles.css';

const VALID_CSV = [
  'date,description,category,subcategory,amount',
  '2027-01-01,no tiene costo,basic,none,0',
  '2027-01-01,no tiene costo,basic,none,30000',
  '2027-01-05,Claro Movil,basic,internet,42500',
  '2027-01-07,Comida,wish,food,35000',
  '2027-01-10,SP500,investing,none,341500',
  '1 ene 2027,Sueldo,income,none,5000000',
].join('\n');

function makeCsvFile(content: string, name = 'transactions.csv'): File {
  return new File([content], name, { type: 'text/csv' });
}

function dropCsv(target: HTMLElement, file: File): void {
  fireEvent.drop(target, {
    dataTransfer: { files: [file], types: ['Files'] },
  });
}

describe('Home CSV upload', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
    window.localStorage.clear();
  });

  it('shows a drag and drop box on /', () => {
    render(<App />);

    expect(screen.getByTestId('csv-dropzone')).toBeInTheDocument();
    expect(screen.getByText(/drag and drop/i)).toBeInTheDocument();
  });

  it('shows a drag and drop box on /home', () => {
    window.history.pushState({}, '', '/home');
    render(<App />);

    expect(screen.getByTestId('csv-dropzone')).toBeInTheDocument();
    expect(screen.getByText(/drag and drop/i)).toBeInTheDocument();
  });

  it('uses the allowed 1120px container max-width on / and /home before upload', () => {
    const first = render(<App />);
    expect(getComputedStyle(screen.getByRole('main')).maxWidth).toBe('1120px');
    first.unmount();

    window.history.pushState({}, '', '/home');
    render(<App />);
    expect(getComputedStyle(screen.getByRole('main')).maxWidth).toBe('1120px');
  });

  it('keeps the same 1120px container max-width after uploading and after removing the file', async () => {
    render(<App />);
    expect(getComputedStyle(screen.getByRole('main')).maxWidth).toBe('1120px');

    dropCsv(screen.getByTestId('csv-dropzone'), makeCsvFile(VALID_CSV));
    await screen.findByRole('region', { name: /financial summary/i });
    expect(getComputedStyle(screen.getByRole('main')).maxWidth).toBe('1120px');

    await userEvent.click(screen.getByRole('button', { name: /remove file/i }));
    expect(screen.getByTestId('csv-dropzone')).toBeInTheDocument();
    expect(getComputedStyle(screen.getByRole('main')).maxWidth).toBe('1120px');
  });

  it('uses the allowed 1120px container max-width on category review pages', () => {
    window.history.pushState({}, '', '/category/basic');
    render(<App />);

    expect(screen.getByRole('heading', { name: /category review/i })).toBeInTheDocument();
    expect(getComputedStyle(screen.getByRole('main')).maxWidth).toBe('1120px');
  });

  it('loads the financial summary in COP and splits gastos into basic, wish, investing', async () => {
    render(<App />);

    dropCsv(screen.getByTestId('csv-dropzone'), makeCsvFile(VALID_CSV));

    // income = 5.000.000, expenses = 0 + 30000 + 42500 + 35000 + 341500 = 449.000, balance = 4.551.000
    const summary = await screen.findByRole('region', { name: /financial summary/i });
    expect(within(summary).getByText('COP 5.000.000')).toBeInTheDocument();
    expect(within(summary).getByText('COP 449.000')).toBeInTheDocument();
    expect(within(summary).getByText('COP 4.551.000')).toBeInTheDocument();
    expect(within(summary).getByText(/6 transactions/i)).toBeInTheDocument();

    const gastosSection = screen.getByRole('region', { name: /^expenses by main category$/i });
    expect(within(gastosSection).getByText('Basic').nextSibling).toHaveTextContent('COP 72.500');
    expect(within(gastosSection).getByText('Wish').nextSibling).toHaveTextContent('COP 35.000');
    expect(within(gastosSection).getByText('Investing').nextSibling).toHaveTextContent('COP 341.500');
  });

  it('loads the financial summary when a CSV is picked with the file input', async () => {
    render(<App />);

    await userEvent.upload(screen.getByLabelText(/upload csv/i), makeCsvFile(VALID_CSV));

    const summary = await screen.findByRole('region', { name: /financial summary/i });
    expect(within(summary).getByText('COP 5.000.000')).toBeInTheDocument();
  });

  it('saves the latest upload and restores its dashboard after remounting', async () => {
    const firstRender = render(<App />);
    dropCsv(screen.getByTestId('csv-dropzone'), makeCsvFile(VALID_CSV));

    const summary = await screen.findByRole('region', { name: /financial summary/i });
    expect(within(summary).getByText('COP 5.000.000')).toBeInTheDocument();
    const saved = window.localStorage.getItem('financecode:last-uploaded-transactions');
    expect(saved).not.toBeNull();
    expect(JSON.parse(saved ?? '[]')).toHaveLength(6);

    firstRender.unmount();
    render(<App />);

    const restoredSummary = screen.getByRole('region', { name: /financial summary/i });
    expect(within(restoredSummary).getByText('COP 5.000.000')).toBeInTheDocument();
    expect(screen.getByRole('table')).toHaveTextContent('Claro Movil');
    expect(screen.queryByTestId('csv-dropzone')).not.toBeInTheDocument();
  });

  it('ignores invalid saved data and returns to the upload screen', () => {
    window.localStorage.setItem('financecode:last-uploaded-transactions', '{bad json');
    render(<App />);

    expect(screen.getByTestId('csv-dropzone')).toBeInTheDocument();
    expect(window.localStorage.getItem('financecode:last-uploaded-transactions')).toBeNull();
  });

  it('shows an error listing the new required columns when subcategory is missing', async () => {
    render(<App />);

    dropCsv(
      screen.getByTestId('csv-dropzone'),
      makeCsvFile('date,description,category,amount\n2027-01-01,Test,basic,30000'),
    );

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('subcategory');
    expect(alert).toHaveTextContent(/date.*description.*category.*subcategory.*amount/);
  });
});

describe('CSV template on /', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('shows the blank CSV template with the expected columns', () => {
    render(<App />);

    expect(screen.getByText(/don't have a csv/i)).toBeInTheDocument();
    expect(
      screen.getByText(/date,description,category,subcategory,amount/),
    ).toBeInTheDocument();
  });

  it('provides a downloadable blank CSV template', () => {
    render(<App />);

    const link = screen.getByRole('link', { name: /download blank csv template/i });
    expect(link).toHaveAttribute('download', 'template.csv');
    const decoded = decodeURIComponent(link.getAttribute('href') ?? '');
    expect(decoded).toContain('date,description,category,subcategory,amount');
    expect(decoded).toBe('data:text/csv;charset=utf-8,date,description,category,subcategory,amount');
  });
});

describe('Dark mode', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it('uses dark mode by default and toggles theme', async () => {
    render(<App />);

    const toggle = screen.getByRole('button', { name: 'Theme' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(toggle).toHaveTextContent('Light mode');
    expect(document.documentElement.dataset.theme).toBe('dark');

    await userEvent.click(toggle);

    expect(screen.getByRole('button', { name: 'Theme' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Theme' })).toHaveTextContent('Dark mode');
    expect(document.documentElement.dataset.theme).toBe('light');

    await userEvent.click(screen.getByRole('button', { name: 'Theme' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('persists the selected theme and restores it after remount', async () => {
    const firstRender = render(<App />);

    await userEvent.click(screen.getByRole('button', { name: 'Theme' }));
    expect(window.localStorage.getItem('financecode:theme')).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');

    firstRender.unmount();
    render(<App />);

    expect(screen.getByRole('button', { name: 'Theme' })).toHaveAttribute('aria-pressed', 'false');
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('shows translated theme controls in Spanish', async () => {
    render(<App />);

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'es');

    const toggle = screen.getByRole('button', { name: 'Tema' });
    expect(toggle).toHaveTextContent('Modo claro');

    await userEvent.click(toggle);
    expect(screen.getByRole('button', { name: 'Tema' })).toHaveTextContent('Modo oscuro');
  });
});

describe('Language switch on home', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('switches the UI from English to Spanish and back', async () => {
    render(<App />);

    expect(screen.getByText(/drag and drop your csv file here/i)).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'es');

    expect(screen.getByText(/arrastra y suelta tu archivo csv aquí/i)).toBeInTheDocument();
    expect(screen.getByText(/sube un csv para ver tu resumen financiero/i)).toBeInTheDocument();
    expect(screen.getByText(/descargar plantilla csv vacía/i)).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Idioma' }), 'en');

    expect(screen.getByText(/drag and drop your csv file here/i)).toBeInTheDocument();
  });

  it('shows the financial summary labels in Spanish', async () => {
    render(<App />);

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'es');
    dropCsv(screen.getByTestId('csv-dropzone'), makeCsvFile(VALID_CSV));

    const summary = await screen.findByRole('region', { name: /resumen financiero/i });
    expect(within(summary).getByText('COP 5.000.000')).toBeInTheDocument();
    expect(within(summary).getByText('Gastos')).toBeInTheDocument();
    expect(within(summary).getByText('Balance')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /ingresos y gastos por categor.*?principal/i })).toBeInTheDocument();
  });
});
