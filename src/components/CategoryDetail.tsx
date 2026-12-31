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
  const total = categoryTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
  const totalCount = categoryTransactions.length;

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
        <h3>{t.monthlySpendTitle}</h3>
        {monthlyData.length > 0 ? (
          <div className="category-detail__line-chart">
            <ResponsiveContainer width="100%" height={340} initialDimension={{ width: 760, height: 340 }}>
              <LineChart data={monthlyData} margin={{ top: 12, right: 20, bottom: 8, left: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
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
    </section>
  );
}
