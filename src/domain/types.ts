export type MainCategory = 'basic' | 'wish' | 'investing';

export type Category = MainCategory | 'income';

export type Transaction = {
  id: string;
  date: string; // ISO 'YYYY-MM-DD'
  description: string;
  category: Category;
  subcategory: string; // e.g. 'food', 'motorbike', or 'none'
  amount: number; // non-negative integer in COP
};

export type Summary = {
  income: number; // sum of amounts with category 'income'
  expenses: number; // sum of amounts with category 'basic' | 'wish' | 'investing'
  balance: number; // income - expenses
  count: number;
  byCategory: Record<MainCategory, number>;
};

export type CategoryFilter = 'all' | 'expenses' | Category;

export type TransactionFilters = {
  category: CategoryFilter;
  month: string; // 'all' or 'YYYY-MM'
  date: string; // '' or 'YYYY-MM-DD'
  search: string;
};

export type SortOrder = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

export type MonthlySummary = {
  month: string; // 'YYYY-MM'
  income: number;
  expenses: number;
};

export type CsvLoadError =
  | {
      kind: 'invalid-headers';
      message: string;
      missing: string[];
      found: string[];
      expected: string[];
    }
  | { kind: 'parse-error'; message: string }
  | { kind: 'read-error'; message: string };

export type LoadResult =
  | { status: 'ready'; transactions: Transaction[]; skippedRows: number[] }
  | { status: 'error'; error: CsvLoadError };
