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
  count: number;
  amount: number;
};

function formatMonth(month: string, language: Language): string {
  const date = new Date(`${month}-01T00:00:00Z`);
  return new Intl.DateTimeFormat(language === 'es' ? 'es-CO' : 'en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function CategoryDetail({ category, transactions, t, language, onBack }: Props): ReactElement {
  const [selectedMonth, setSelectedMonth] = useState('all');
  const categoryNames: Record<Category, string> = {
    basic: t.basic,
    wish: t.wish,
    investing: t.investing,
    income: t.income,
  };
  const categoryTransactions = transactions.filter((transaction) => transaction.category === category);
  const grouped = new Map<string, { count: number; amount: number }>();

  for (const transaction of categoryTransactions) {
    const month = transaction.date.slice(0, 7);
    const current = grouped.get(month) ?? { count: 0, amount: 0 };
    current.count += 1;
    current.amount += transaction.amount;
    grouped.set(month, current);
  }

  const monthlyData: MonthlyAmount[] = Array.from(grouped, ([month, values]) => ({
    month,
    ...values,
  }))
    .sort((a, b) => a.month.localeCompare(b.month));
  const monthOptions = [...monthlyData].sort((a, b) => b.month.localeCompare(a.month));
  const total = categoryTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
  const totalCount = categoryTransactions.length;
  const visibleTransactions = (selectedMonth === 'all'
    ? categoryTransactions
    : categoryTransactions.filter((transaction) => transaction.date.slice(0, 7) === selectedMonth)
  ).slice().sort((a, b) => b.date.localeCompare(a.date) || b.amount - a.amount);
  const visibleTotal = visibleTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);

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
        </div>
        {monthlyData.length > 0 ? (
          <div className="category-detail__line-chart">
            <ResponsiveContainer width="100%" height={340} initialDimension={{ width: 760, height: 340 }}>
              <LineChart data={monthlyData} margin={{ top: 12, right: 20, bottom: 8, left: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                <XAxis dataKey="month" tickFormatter={(month: string) => formatMonth(month, language)} />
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
                  dot={{ r: 5, fill: '#2563eb' }}
                  activeDot={{ r: 7 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="empty-state">{t.noTransactionsMatch}</p>
        )}
      </section>

      <section className="transactions category-detail__monthly-table">
        <div className="transactions__header">
          <h3>{t.monthlySpendTitle}</h3>
          <span>{t.transactions(totalCount)}</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t.monthLabel}</th>
                <th>{t.countLabel}</th>
                <th>{t.monthlyAmountLabel}</th>
              </tr>
            </thead>
            <tbody>
              {monthlyData.map((entry) => (
                <tr key={entry.month}>
                  <th scope="row">{formatMonth(entry.month, language)}</th>
                  <td>{t.transactions(entry.count)}</td>
                  <td className="amount-cell">{formatCOP(entry.amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">{t.totalLabel}</th>
                <td>{t.transactions(totalCount)}</td>
                <td className="amount-cell">{formatCOP(total)}</td>
              </tr>
            </tfoot>
          </table>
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
            <table>
              <thead>
                <tr>
                  <th>{t.filterDate}</th>
                  <th>{t.tableDescription}</th>
                  <th>{t.tableSubcategory}</th>
                  <th>{t.tableAmount}</th>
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
