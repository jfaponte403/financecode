import type { ReactElement } from 'react';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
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

const COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#7c3aed', '#0891b2', '#db2777', '#64748b'];

export function CategoryDetail({ category, transactions, t, language, onBack }: Props): ReactElement {
  const categoryNames: Record<Category, string> = {
    basic: t.basic,
    wish: t.wish,
    investing: t.investing,
    income: t.income,
  };
  const categoryTransactions = transactions.filter((transaction) => transaction.category === category);
  const bySubcategory = new Map<string, number>();

  for (const transaction of categoryTransactions) {
    const rawSubcategory = transaction.subcategory.trim();
    const subcategory = rawSubcategory === '' || rawSubcategory.toLowerCase() === 'none'
      ? t.genericSubcategory
      : rawSubcategory;
    bySubcategory.set(subcategory, (bySubcategory.get(subcategory) ?? 0) + transaction.amount);
  }

  const chartData = Array.from(bySubcategory, ([subcategory, amount]) => ({ subcategory, amount }))
    .sort((a, b) => b.amount - a.amount);
  const total = categoryTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
  const dateFormatter = new Intl.DateTimeFormat(language === 'es' ? 'es-CO' : 'en-US', {
    dateStyle: 'medium',
    timeZone: 'UTC',
  });

  return (
    <section className="category-detail" aria-labelledby="category-detail-title">
      <button type="button" className="button-secondary" onClick={onBack}>
        {t.backToDashboard}
      </button>
      <header className="category-detail__header">
        <h2 id="category-detail-title">{t.categoryReviewTitle}: {categoryNames[category]}</h2>
        <p>{formatCOP(total)}</p>
        <span>{t.transactions(categoryTransactions.length)}</span>
      </header>

      <section className="category-detail__chart" aria-label={t.subcategoryBreakdown}>
        <h3>{t.subcategoryBreakdown}</h3>
        {chartData.length > 0 ? (
          <>
            <div className="category-detail__pie">
              <ResponsiveContainer width="100%" height={340} initialDimension={{ width: 760, height: 340 }}>
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="amount"
                    nameKey="subcategory"
                    cx="50%"
                    cy="48%"
                    outerRadius="70%"
                    isAnimationActive={false}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={entry.subcategory} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCOP(Number(value ?? 0))} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="category-detail__breakdown">
              {chartData.map((entry) => (
                <li key={entry.subcategory}>
                  <span>{entry.subcategory}</span>
                  <strong>{formatCOP(entry.amount)}</strong>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="empty-state">{t.noTransactionsMatch}</p>
        )}
      </section>

      <section className="transactions category-detail__transactions">
        <div className="transactions__header">
          <h3>{t.countLabel}</h3>
          <span>{t.transactions(categoryTransactions.length)}</span>
        </div>
        {categoryTransactions.length > 0 ? (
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
                {categoryTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{dateFormatter.format(new Date(`${transaction.date}T00:00:00Z`))}</td>
                    <td>{transaction.description}</td>
                    <td>{transaction.subcategory.trim() && transaction.subcategory.toLowerCase() !== 'none'
                      ? transaction.subcategory
                      : t.genericSubcategory}</td>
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
