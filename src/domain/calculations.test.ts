import { describe, expect, it } from 'vitest';
import {
  calculateSummary,
  filterTransactions,
  findTopExpense,
  findTopIncome,
  formatCOP,
  listAvailableMonths,
  sortTransactions,
  summarizeByMonth,
} from './calculations';
import type { Transaction, TransactionFilters } from './types';

function tx(partial: Partial<Transaction>): Transaction {
  return {
    id: '1',
    date: '2027-01-01',
    description: 'test',
    category: 'basic',
    subcategory: 'none',
    amount: 0,
    ...partial,
  };
}

describe('calculateSummary with COP main categories', () => {
  it('computes income from category income and expenses split into basic, wish, investing', () => {
    const transactions: Transaction[] = [
      tx({ id: '1', category: 'income', amount: 5_000_000 }),
      tx({ id: '2', category: 'income', amount: 1_850_000, subcategory: 'mappi' }),
      tx({ id: '3', category: 'basic', amount: 42_500, subcategory: 'internet' }),
      tx({ id: '4', category: 'basic', amount: 0, subcategory: 'none' }),
      tx({ id: '5', category: 'wish', amount: 30_000, subcategory: 'food' }),
      tx({ id: '6', category: 'investing', amount: 341_500, subcategory: 'sp500' }),
    ];

    expect(calculateSummary(transactions)).toEqual({
      income: 6_850_000,
      expenses: 414_000,
      balance: 6_436_000,
      count: 6,
      byCategory: {
        basic: 42_500,
        wish: 30_000,
        investing: 341_500,
      },
    });
  });

  it('returns zeros for an empty list', () => {
    expect(calculateSummary([])).toEqual({
      income: 0,
      expenses: 0,
      balance: 0,
      count: 0,
      byCategory: { basic: 0, wish: 0, investing: 0 },
    });
  });
});

const SAMPLE: Transaction[] = [
  tx({ id: '1', date: '2026-12-01', description: 'Sueldo diciembre', category: 'income', subcategory: 'salario', amount: 3_000_000 }),
  tx({ id: '2', date: '2026-12-05', description: 'Arriendo', category: 'basic', subcategory: 'housing', amount: 900_000 }),
  tx({ id: '3', date: '2026-12-20', description: 'Cena Navidad', category: 'wish', subcategory: 'food', amount: 120_000 }),
  tx({ id: '4', date: '2027-01-01', description: 'no tiene costo', category: 'basic', subcategory: 'none', amount: 0 }),
  tx({ id: '5', date: '2027-01-05', description: 'Claro Movil', category: 'basic', subcategory: 'internet', amount: 42_500 }),
  tx({ id: '6', date: '2027-01-08', description: 'Gasolina', category: 'basic', subcategory: 'motorbike', amount: 60_000 }),
  tx({ id: '7', date: '2027-01-15', description: 'Sueldo enero', category: 'income', subcategory: 'salario', amount: 3_500_000 }),
  tx({ id: '8', date: '2027-01-25', description: 'SP500', category: 'investing', subcategory: 'stocks', amount: 341_500 }),
];

const NO_FILTERS: TransactionFilters = { category: 'all', month: 'all', date: '', search: '' };

describe('filterTransactions', () => {
  it('returns all transactions when filters are empty/all', () => {
    expect(filterTransactions(SAMPLE, NO_FILTERS)).toHaveLength(8);
  });

  it('filters by main category', () => {
    const result = filterTransactions(SAMPLE, { ...NO_FILTERS, category: 'wish' });
    expect(result.map((t) => t.description)).toEqual(['Cena Navidad']);
  });

  it('filters by month (YYYY-MM)', () => {
    const result = filterTransactions(SAMPLE, { ...NO_FILTERS, month: '2026-12' });
    expect(result.map((t) => t.id)).toEqual(['1', '2', '3']);
  });

  it('filters by exact date', () => {
    const result = filterTransactions(SAMPLE, { ...NO_FILTERS, date: '2027-01-05' });
    expect(result.map((t) => t.description)).toEqual(['Claro Movil']);
  });

  it('searches case-insensitively in description, subcategory (food/motorbike), and category', () => {
    expect(filterTransactions(SAMPLE, { ...NO_FILTERS, search: 'claro' }).map((t) => t.description)).toEqual([
      'Claro Movil',
    ]);
    expect(filterTransactions(SAMPLE, { ...NO_FILTERS, search: 'FOOD' }).map((t) => t.description)).toEqual([
      'Cena Navidad',
    ]);
    expect(
      filterTransactions(SAMPLE, { ...NO_FILTERS, search: ' Motorbike ' }).map((t) => t.description),
    ).toEqual(['Gasolina']);
    expect(filterTransactions(SAMPLE, { ...NO_FILTERS, search: 'investing' }).map((t) => t.description)).toEqual([
      'SP500',
    ]);
  });

  it('combines multiple filters with AND logic', () => {
    const result = filterTransactions(SAMPLE, {
      category: 'basic',
      month: '2027-01',
      date: '',
      search: 'motorbike',
    });
    expect(result.map((t) => t.id)).toEqual(['6']);
  });
});

describe('listAvailableMonths', () => {
  it('returns unique YYYY-MM months sorted newest first', () => {
    expect(listAvailableMonths(SAMPLE)).toEqual(['2027-01', '2026-12']);
    expect(listAvailableMonths([])).toEqual([]);
  });
});

describe('sortTransactions', () => {
  it('sorts by amount descending (highest cost/income first) without mutating input', () => {
    const copy = [...SAMPLE];
    const sorted = sortTransactions(copy, 'amount-desc');
    expect(sorted[0].description).toBe('Sueldo enero');
    expect(sorted[sorted.length - 1].description).toBe('no tiene costo');
    expect(copy).toEqual(SAMPLE);
  });

  it('sorts by amount ascending (zero-cost first)', () => {
    const sorted = sortTransactions(SAMPLE, 'amount-asc');
    expect(sorted[0].amount).toBe(0);
    expect(sorted[sorted.length - 1].amount).toBe(3_500_000);
  });

  it('sorts by date ascending and descending', () => {
    expect(sortTransactions(SAMPLE, 'date-asc')[0].date).toBe('2026-12-01');
    expect(sortTransactions(SAMPLE, 'date-desc')[0].date).toBe('2027-01-25');
  });
});

describe('findTopExpense and findTopIncome', () => {
  it('finds the largest gasto ignoring income, and the largest income', () => {
    expect(findTopExpense(SAMPLE)?.description).toBe('Arriendo');
    expect(findTopExpense(SAMPLE)?.amount).toBe(900_000);
    expect(findTopIncome(SAMPLE)?.description).toBe('Sueldo enero');
    expect(findTopIncome(SAMPLE)?.amount).toBe(3_500_000);
  });

  it('returns null when no expenses or no income exist in the given list', () => {
    const onlyIncome = SAMPLE.filter((t) => t.category === 'income');
    expect(findTopExpense(onlyIncome)).toBeNull();
    const onlyExpenses = SAMPLE.filter((t) => t.category !== 'income');
    expect(findTopIncome(onlyExpenses)).toBeNull();
    expect(findTopExpense([])).toBeNull();
    expect(findTopIncome([])).toBeNull();
  });

  it('still returns a zero-cost expense as top expense when it is the only gasto', () => {
    const zeroOnly = SAMPLE.filter((t) => t.id === '4');
    expect(findTopExpense(zeroOnly)?.description).toBe('no tiene costo');
  });
});

describe('summarizeByMonth', () => {
  it('groups income and expenses by month sorted ascending', () => {
    expect(summarizeByMonth(SAMPLE)).toEqual([
      { month: '2026-12', income: 3_000_000, expenses: 1_020_000 },
      { month: '2027-01', income: 3_500_000, expenses: 444_000 },
    ]);
  });

  it('includes months that have only income or only expenses with 0 on the other side', () => {
    const mixed = [
      tx({ id: 'a', date: '2027-02-01', category: 'income', amount: 100_000 }),
      tx({ id: 'b', date: '2027-03-01', category: 'wish', amount: 50_000 }),
    ];
    expect(summarizeByMonth(mixed)).toEqual([
      { month: '2027-02', income: 100_000, expenses: 0 },
      { month: '2027-03', income: 0, expenses: 50_000 },
    ]);
  });
});

describe('formatCOP', () => {
  it('formats positive amounts as whole COP with es-CO thousands separators', () => {
    expect(formatCOP(30000)).toBe('COP 30.000');
    expect(formatCOP(0)).toBe('COP 0');
    expect(formatCOP(5000000)).toBe('COP 5.000.000');
  });

  it('formats negative balances in COP', () => {
    expect(formatCOP(-1500)).toBe('COP -1.500');
  });
});
