import { useState } from 'react';
import type { ReactElement } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatCOP } from '../domain/calculations';
import type { Category, Transaction } from '../domain/types';
import type { Language, Translations } from '../i18n/translations';

type Props = {
  category: Category;
  transactions: Transaction[];
  t: Translations;
  language: Language;
  onBack: () => void;
};

type MonthlyAmount = {
  month: string;
  amount: number;
};

type SortKey = 'date' | 'description' | 'subcategory' | 'amount';
type SortDir = 'asc' | 'desc';

function formatMonth(month: string, language: Language): string {
  const date = new Date(`${month}-01T00:00:00Z`);
  return new Intl.DateTimeFormat(language === 'es' ? 'es-CO' : 'en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function formatMonthShort(month: string, language: Language): string {
  const date = new Date(`${month}-01T00:00:00Z`);
  return new Intl.DateTimeFormat(language === 'es' ? 'es-CO' : 'en-US', {
    month: 'short',
    year: '2-digit',
    timeZone: 'UTC',
  }).format(date);
}

export function CategoryDetail({ category, transactions, t, language, onBack }: Props): ReactElement {
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const categoryNames: Record<Category, string> = {
    basic: t.basic,
    wish: t.wish,
    investing: t.investing,
    income: t.income,
  };
  const categoryTransactions = transactions.filter((transaction) => transaction.category === category);
  const grouped = new Map<string, number>();

  for (const transaction of categoryTransactions) {
    const month = transaction.date.slice(0, 7);
    grouped.set(month, (grouped.get(month) ?? 0) + transaction.amount);
  }

  const monthlyData: MonthlyAmount[] = Array.from(grouped, ([month, amount]) => ({
    month,
    amount,
  }))
    .sort((a, b) => a.month.localeCompare(b.month));
  const monthOptions = [...monthlyData].sort((a, b) => b.month.localeCompare(a.month));
  const total = categoryTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
  const totalCount = categoryTransactions.length;

  const filteredTransactions = selectedMonth === 'all'
    ? categoryTransactions
    : categoryTransactions.filter((transaction) => transaction.date.slice(0, 7) === selectedMonth);

  const visibleTransactions = filteredTransactions.slice().sort((a, b) => {
    let cmp = 0;
    if (sortKey === 'date') cmp = a.date.localeCompare(b.date);
    else if (sortKey === 'description') cmp = a.description.localeCompare(b.description, undefined, { sensitivity: 'base' });
    else if (sortKey === 'subcategory') cmp = a.subcategory.localeCompare(b.subcategory, undefined, { sensitivity: 'base' });
    else cmp = a.amount - b.amount;
    if (cmp === 0) cmp = a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
    return sortDir === 'asc' ? cmp : -cmp;
  });
  const visibleTotal = visibleTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);

  const handleSort = (key: SortKey): void => {
    if (sortKey === key) {
      setSortDir((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'date' || key === 'amount' ? 'desc' : 'asc');
    }
  };

  const sortIndicator = (key: SortKey): string => {
    if (sortKey !== key) return '↕';
    return sortDir === 'asc' ? '↑' : '↓';
  };

  const ariaSort = (key: SortKey): 'ascending' | 'descending' | 'none' => {
    if (sortKey !== key) return 'none';
    return sortDir === 'asc' ? 'ascending' : 'descending';
  };

  return (
    <section className="category-detail" aria-labelledby="category-detail-title">
      <button type="button" className="button-secondary" onClick={onBack}>
        {t.backToDashboard}
      </button>
      <header className="category-detail__header">
        <h2 id="category-detail-title">{t.categoryReviewTitle}: {categoryNames[category]}</h2>
        <p>{formatCOP(total)}</p>
        <span>{t.transactions(totalCount)}</span>
      </header>

      <section className="category-detail__chart" aria-label={t.monthlySpendTitle}>
        <div className="category-detail__chart-header">
          <h3>{t.monthlySpendTitle}</h3>
        </div>
        {monthlyData.length > 0 ? (
          <div className="category-detail__line-chart">
            <ResponsiveContainer width="100%" height={340} initialDimension={{ width: 760, height: 340 }}>
              <LineChart
                data={monthlyData}
                margin={{ top: 12, right: 20, bottom: 8, left: 12 }}
                onClick={(state) => {
                  const month = state?.activeLabel;
                  if (typeof month === 'string' && grouped.has(month)) {
                    setSelectedMonth(month);
                  }
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                <XAxis dataKey="month" tickFormatter={(month: string) => formatMonthShort(month, language)} />
                <YAxis tickFormatter={(value: number) => new Intl.NumberFormat('es-CO', { notation: 'compact', maximumFractionDigits: 1 }).format(value)} />
                <Tooltip
                  labelFormatter={(month) => formatMonth(String(month), language)}
                  formatter={(value) => formatCOP(Number(value ?? 0))}
                />
                <Line
                  type="monotone"
                  dataKey="amount"
                  name={t.monthlyAmountLabel}
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#2563eb', cursor: 'pointer' }}
                  activeDot={{
                    r: 7,
                    cursor: 'pointer',
                    onClick: (_event: unknown, payload: unknown) => {
                      const month = (payload as { payload?: { month?: string } } | null)?.payload?.month;
                      if (typeof month === 'string') {
                        setSelectedMonth(month);
                      }
                    },
                  }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="empty-state">{t.noTransactionsMatch}</p>
        )}
        <div className="category-detail__month-bar">
          <label className="category-detail__month-picker">
            <span>{t.filterMonth}</span>
            <select
              aria-label={t.filterMonth}
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
            >
              <option value="all">{t.allMonths}</option>
              {monthOptions.map((entry) => (
                <option key={entry.month} value={entry.month}>
                  {formatMonth(entry.month, language)}
                </option>
              ))}
            </select>
          </label>
          <p className="category-detail__month-total">
            <span>{selectedMonth === 'all' ? t.allMonths : formatMonth(selectedMonth, language)}</span>
            <strong>{formatCOP(visibleTotal)}</strong>
          </p>
        </div>
      </section>

      <section className="transactions category-detail__transactions" aria-label={t.countLabel}>
        <div className="transactions__header">
          <h3>
            {selectedMonth === 'all'
              ? t.countLabel
              : `${t.countLabel} — ${formatMonth(selectedMonth, language)}`}
          </h3>
          <span>{t.transactions(visibleTransactions.length)}</span>
        </div>
        <p className="category-detail__visible-total">
          {t.totalLabel}: {formatCOP(visibleTotal)}
        </p>
        {visibleTransactions.length > 0 ? (
          <div className="table-wrap">
            <table className="transactions-table">
              <thead>
                <tr>
                  <th aria-sort={ariaSort('date')}>
                    <button type="button" className="sort-button" onClick={() => handleSort('date')}>
                      <span>{t.filterDate}</span>
                      <span className="sort-indicator" aria-hidden="true">{sortIndicator('date')}</span>
                    </button>
                  </th>
                  <th aria-sort={ariaSort('description')}>
                    <button type="button" className="sort-button" onClick={() => handleSort('description')}>
                      <span>{t.tableDescription}</span>
                      <span className="sort-indicator" aria-hidden="true">{sortIndicator('description')}</span>
                    </button>
                  </th>
                  <th aria-sort={ariaSort('subcategory')}>
                    <button type="button" className="sort-button" onClick={() => handleSort('subcategory')}>
                      <span>{t.tableSubcategory}</span>
                      <span className="sort-indicator" aria-hidden="true">{sortIndicator('subcategory')}</span>
                    </button>
                  </th>
                  <th className="amount-cell" aria-sort={ariaSort('amount')}>
                    <button type="button" className="sort-button sort-button--right" onClick={() => handleSort('amount')}>
                      <span>{t.tableAmount}</span>
                      <span className="sort-indicator" aria-hidden="true">{sortIndicator('amount')}</span>
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{transaction.date}</td>
                    <td>{transaction.description}</td>
                    <td>{transaction.subcategory}</td>
                    <td className="amount-cell">{formatCOP(transaction.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">{t.noTransactionsMatch}</p>
        )}
      </section>
    </section>
  );
}
