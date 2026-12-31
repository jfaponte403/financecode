import { useRef, useState } from 'react';
import type { ChangeEvent, ReactElement } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  calculateSummary,
  filterTransactions,
  findTopExpense,
  findTopIncome,
  formatCOP,
  listAvailableMonths,
  sortTransactions,
  summarizeByMonth,
} from '../domain/calculations';
import type {
  CategoryFilter,
  Category,
  SortOrder,
  Transaction,
  TransactionFilters,
} from '../domain/types';
import type { Language, Translations } from '../i18n/translations';
import { SummaryCards } from './SummaryCards';

type Props = {
  transactions: Transaction[];
  t: Translations;
  language: Language;
  onFile: (file: File) => void;
  onClearFile: () => void;
  onCategorySelect: (category: Category) => void;
};

const INITIAL_FILTERS: TransactionFilters = {
  category: 'all',
  month: 'all',
  date: '',
  search: '',
};

function formatMonthLabel(month: string, language: Language): string {
  const date = new Date(`${month}-01T00:00:00Z`);
  const label = new Intl.DateTimeFormat(language === 'es' ? 'es-CO' : 'en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

const COMPACT_NUMBER = new Intl.NumberFormat('es-CO', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

export function Dashboard({ transactions, t, language, onFile, onClearFile, onCategorySelect }: Props): ReactElement {
  const [filters, setFilters] = useState<TransactionFilters>(INITIAL_FILTERS);
  const [sortOrder, setSortOrder] = useState<SortOrder>('date-desc');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const months = listAvailableMonths(transactions);
  const filtered = filterTransactions(transactions, filters);
  const summary = calculateSummary(filtered);
  const topExpense = findTopExpense(filtered);
  const topIncome = findTopIncome(filtered);
  const sorted = sortTransactions(filtered, sortOrder);

  const categoryData = [
    { name: t.basic, amount: summary.byCategory.basic, category: 'basic' as const },
    { name: t.wish, amount: summary.byCategory.wish, category: 'wish' as const },
    { name: t.investing, amount: summary.byCategory.investing, category: 'investing' as const },
    { name: t.income, amount: summary.income, category: 'income' as const },
  ];
  const monthlyData = summarizeByMonth(filtered);
  const categoryNames = {
    basic: t.basic,
    wish: t.wish,
    investing: t.investing,
    income: t.income,
  };

  const updateFilter = <K extends keyof TransactionFilters>(
    key: K,
    value: TransactionFilters[K],
  ): void => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReplaceChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0];
    if (file) onFile(file);
    event.target.value = '';
  };

  return (
    <div className="dashboard">
      <div className="dashboard__toolbar">
        <p className="dashboard__count">{t.transactions(summary.count)}</p>
        <div>
          <button type="button" className="button-secondary" onClick={onClearFile}>
            {t.removeFile}
          </button>{' '}
          <button
            type="button"
            className="button-secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            {t.uploadAnother}
          </button>
          <input
            ref={fileInputRef}
            className="visually-hidden"
            type="file"
            accept=".csv,text/csv"
            aria-label={t.uploadAnotherAria}
            onChange={handleReplaceChange}
          />
        </div>
      </div>

      <div className="charts">
        <section className="chart-card chart-card--primary" aria-label={t.categoryChartTitle}>
          <h2>{t.categoryChartTitle}</h2>
          <div className="chart-scroll">
            <ResponsiveContainer width="100%" height={340} initialDimension={{ width: 760, height: 340 }}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                <XAxis dataKey="name" interval={0} />
                <YAxis tickFormatter={(value: number) => COMPACT_NUMBER.format(value)} width={60} />
                <Tooltip
                  formatter={(value, _name, item) => [
                    formatCOP(Number(value ?? 0)),
                    String(item.payload.name),
                  ]}
                />
                <Bar
                  dataKey="amount"
                  name={t.expenses}
                  fill="#2563eb"
                  cursor="pointer"
                  isAnimationActive={false}
                  onClick={(entry) => {
                    const category = entry?.payload?.category;
                    if (category === 'basic' || category === 'wish' || category === 'investing' || category === 'income') {
                      onCategorySelect(category);
                    }
                  }}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={entry.name} fill={index === 3 ? '#16a34a' : '#2563eb'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="chart-legend">
            <span className="chart-legend__item chart-legend__item--expense">{t.expenses}</span>
            <span className="chart-legend__item chart-legend__item--income">{t.income}</span>
          </p>
        </section>

        <section className="chart-card" aria-label={t.monthlyChartTitle}>
          <div className="chart-card__heading">
            <h2>{t.monthlyChartTitle}</h2>
            <p className="chart-card__total">{t.expenses}: {formatCOP(summary.expenses)}</p>
          </div>
          <div className="chart-scroll">
            <BarChart width={480} height={280} data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
              <XAxis dataKey="month" interval={0} />
              <YAxis tickFormatter={(value: number) => COMPACT_NUMBER.format(value)} width={60} />
              <Tooltip formatter={(value) => formatCOP(Number(value ?? 0))} />
              <Bar dataKey="income" name={t.income} fill="#16a34a" isAnimationActive={false} />
              <Bar
                dataKey="expenses"
                name={t.expenses}
                fill="#dc2626"
                cursor="pointer"
                isAnimationActive={false}
                onClick={(entry) => {
                  const month = entry?.payload?.month;
                  if (typeof month === 'string') {
                    setFilters((prev) => ({ ...prev, month, category: 'expenses', date: '', search: '' }));
                  }
                }}
              />
            </BarChart>
          </div>
          <p className="chart-legend">
            <span className="chart-legend__item chart-legend__item--income">{t.income}</span>
            <span className="chart-legend__item chart-legend__item--expense">{t.expenses}</span>
          </p>
        </section>
      </div>

      <SummaryCards summary={summary} t={t} />

      <section className="highlights" aria-label={t.topExpenseTitle}>
        <article className="highlight-card highlight-card--expense">
          <h2>{t.topExpenseTitle}</h2>
          {topExpense ? (
            <>
              <p className="highlight-card__desc">{topExpense.description}</p>
              <p className="highlight-card__amount">{formatCOP(topExpense.amount)}</p>
              <p className="highlight-card__meta">
                {topExpense.date} · {topExpense.subcategory}
              </p>
            </>
          ) : (
            <p className="highlight-card__empty">{t.noExpenses}</p>
          )}
        </article>

        <article className="highlight-card highlight-card--income">
          <h2>{t.topIncomeTitle}</h2>
          {topIncome ? (
            <>
              <p className="highlight-card__desc">{topIncome.description}</p>
              <p className="highlight-card__amount">{formatCOP(topIncome.amount)}</p>
              <p className="highlight-card__meta">
                {topIncome.date} · {topIncome.subcategory}
              </p>
            </>
          ) : (
            <p className="highlight-card__empty">{t.noIncome}</p>
          )}
        </article>
      </section>

      <section className="filters" aria-label={t.filtersTitle}>
        <h2>{t.filtersTitle}</h2>
        <div className="filters__grid">
          <div className="filters__field">
            <label htmlFor="filter-category">{t.filterCategory}</label>
            <select
              id="filter-category"
              value={filters.category}
              onChange={(event) =>
                updateFilter('category', event.target.value as CategoryFilter)
              }
            >
              <option value="all">{t.allCategories}</option>
              <option value="expenses">{t.expenses}</option>
              <option value="basic">{t.basic}</option>
              <option value="wish">{t.wish}</option>
              <option value="investing">{t.investing}</option>
              <option value="income">{t.income}</option>
            </select>
          </div>

          <div className="filters__field">
            <label htmlFor="filter-month">{t.filterMonth}</label>
            <select
              id="filter-month"
              value={filters.month}
              onChange={(event) => updateFilter('month', event.target.value)}
            >
              <option value="all">{t.allMonths}</option>
              {months.map((month) => (
                <option key={month} value={month}>
                  {formatMonthLabel(month, language)}
                </option>
              ))}
            </select>
          </div>

          <div className="filters__field">
            <label htmlFor="filter-date">{t.filterDate}</label>
            <input
              id="filter-date"
              type="date"
              value={filters.date}
              onChange={(event) => updateFilter('date', event.target.value)}
            />
          </div>

          <div className="filters__field">
            <label htmlFor="filter-search">{t.filterSearch}</label>
            <input
              id="filter-search"
              type="text"
              placeholder={t.searchPlaceholder}
              value={filters.search}
              onChange={(event) => updateFilter('search', event.target.value)}
            />
          </div>

          <div className="filters__field">
            <label htmlFor="sort-order">{t.sortBy}</label>
            <select
              id="sort-order"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value as SortOrder)}
            >
              <option value="date-desc">{t.sortDateDesc}</option>
              <option value="date-asc">{t.sortDateAsc}</option>
              <option value="amount-desc">{t.sortAmountDesc}</option>
              <option value="amount-asc">{t.sortAmountAsc}</option>
            </select>
          </div>

          <div className="filters__actions">
            <button
              type="button"
              className="button-secondary"
              onClick={() => {
                setFilters(INITIAL_FILTERS);
                setSortOrder('date-desc');
              }}
            >
              {t.clearFilters}
            </button>
          </div>
        </div>
      </section>

      <section className="transactions">
        <div className="transactions__header">
          <h2>{t.countLabel}</h2>
          <span>{t.transactions(sorted.length)}</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t.filterDate}</th>
                <th>{t.tableDescription}</th>
                <th>{t.filterCategory}</th>
                <th>{t.tableSubcategory}</th>
                <th>{t.tableAmount}</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((transaction) => (
                <tr key={transaction.id}>
                  <td>{transaction.date}</td>
                  <td>{transaction.description}</td>
                  <td>{categoryNames[transaction.category]}</td>
                  <td>{transaction.subcategory}</td>
                  <td className="amount-cell">{formatCOP(transaction.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {sorted.length === 0 && <p className="empty-state">{t.noTransactionsMatch}</p>}
      </section>
    </div>
  );
}
