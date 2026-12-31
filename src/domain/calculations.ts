import type {
  MonthlySummary,
  SortOrder,
  Summary,
  Transaction,
  TransactionFilters,
} from './types';

export function calculateSummary(transactions: Transaction[]): Summary {
  const byCategory = { basic: 0, wish: 0, investing: 0 };
  let income = 0;

  for (const transaction of transactions) {
    if (transaction.category === 'income') {
      income += transaction.amount;
    } else {
      byCategory[transaction.category] += transaction.amount;
    }
  }

  const expenses = byCategory.basic + byCategory.wish + byCategory.investing;

  return {
    income,
    expenses,
    balance: income - expenses,
    count: transactions.length,
    byCategory,
  };
}

export function filterTransactions(
  transactions: Transaction[],
  filters: TransactionFilters,
): Transaction[] {
  const search = filters.search.trim().toLowerCase();

  return transactions.filter((transaction) => {
    if (filters.category === 'expenses' && transaction.category === 'income') {
      return false;
    }
    if (
      filters.category !== 'all' &&
      filters.category !== 'expenses' &&
      transaction.category !== filters.category
    ) {
      return false;
    }
    if (
      filters.month !== 'all' &&
      filters.month !== '' &&
      transaction.date.slice(0, 7) !== filters.month
    ) {
      return false;
    }
    if (filters.date !== '' && transaction.date !== filters.date) {
      return false;
    }
    if (search !== '') {
      const haystack =
        `${transaction.description} ${transaction.subcategory} ${transaction.category}`.toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });
}

export function listAvailableMonths(transactions: Transaction[]): string[] {
  const months = new Set(transactions.map((transaction) => transaction.date.slice(0, 7)));
  return Array.from(months).sort((a, b) => b.localeCompare(a));
}

export function sortTransactions(
  transactions: Transaction[],
  order: SortOrder,
): Transaction[] {
  const copy = [...transactions];
  switch (order) {
    case 'amount-desc':
      return copy.sort((a, b) => b.amount - a.amount);
    case 'amount-asc':
      return copy.sort((a, b) => a.amount - b.amount);
    case 'date-asc':
      return copy.sort((a, b) => a.date.localeCompare(b.date));
    case 'date-desc':
      return copy.sort((a, b) => b.date.localeCompare(a.date));
  }
}

export function findTopExpense(transactions: Transaction[]): Transaction | null {
  let best: Transaction | null = null;
  for (const transaction of transactions) {
    if (transaction.category === 'income') continue;
    if (!best || transaction.amount > best.amount) {
      best = transaction;
    }
  }
  return best;
}

export function findTopIncome(transactions: Transaction[]): Transaction | null {
  let best: Transaction | null = null;
  for (const transaction of transactions) {
    if (transaction.category !== 'income') continue;
    if (!best || transaction.amount > best.amount) {
      best = transaction;
    }
  }
  return best;
}

export function summarizeByMonth(transactions: Transaction[]): MonthlySummary[] {
  const byMonth = new Map<string, MonthlySummary>();

  for (const transaction of transactions) {
    const month = transaction.date.slice(0, 7);
    let entry = byMonth.get(month);
    if (!entry) {
      entry = { month, income: 0, expenses: 0 };
      byMonth.set(month, entry);
    }
    if (transaction.category === 'income') {
      entry.income += transaction.amount;
    } else {
      entry.expenses += transaction.amount;
    }
  }

  return Array.from(byMonth.values()).sort((a, b) => a.month.localeCompare(b.month));
}

const COP_FORMATTER = new Intl.NumberFormat('es-CO', {
  maximumFractionDigits: 0,
});

export function formatCOP(value: number): string {
  return `COP ${COP_FORMATTER.format(value)}`;
}
