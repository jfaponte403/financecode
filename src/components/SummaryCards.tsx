import type { ReactElement } from 'react';
import type { Translations } from '../i18n/translations';
import { formatCOP } from '../domain/calculations';
import type { Summary } from '../domain/types';

type Props = {
  summary: Summary;
  t: Translations;
};

export function SummaryCards({ summary, t }: Props): ReactElement {
  return (
    <>
      <section className="summary" aria-label={t.summaryAria}>
        <article className="summary__card">
          <h2>{t.income}</h2>
          <p>{formatCOP(summary.income)}</p>
        </article>
        <article className="summary__card">
          <h2>{t.expenses}</h2>
          <p>{formatCOP(summary.expenses)}</p>
        </article>
        <article className="summary__card">
          <h2>{t.balance}</h2>
          <p>{formatCOP(summary.balance)}</p>
        </article>
        <article className="summary__card">
          <h2>{t.countLabel}</h2>
          <p>{t.transactions(summary.count)}</p>
        </article>
      </section>

      <section className="gasto-breakdown" aria-label={t.mainCategoriesTitle}>
        <h2 className="gasto-breakdown__title">{t.mainCategoriesTitle}</h2>
        <div className="summary">
          <article className="summary__card">
            <h2>{t.basic}</h2>
            <p>{formatCOP(summary.byCategory.basic)}</p>
          </article>
          <article className="summary__card">
            <h2>{t.wish}</h2>
            <p>{formatCOP(summary.byCategory.wish)}</p>
          </article>
          <article className="summary__card">
            <h2>{t.investing}</h2>
            <p>{formatCOP(summary.byCategory.investing)}</p>
          </article>
        </div>
      </section>
    </>
  );
}
