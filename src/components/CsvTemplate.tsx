import type { ReactElement } from 'react';
import { EXAMPLE_CSV, EXAMPLE_CSV_FILENAME, EXAMPLE_CSV_HREF } from '../data/templateCsv';
import type { Translations } from '../i18n/translations';

type Props = {
  t: Translations;
};

export function CsvTemplate({ t }: Props): ReactElement {
  return (
    <section className="template" aria-label={t.templateTitle}>
      <h2>{t.templateTitle}</h2>
      <p>{t.templateDescription}</p>
      <pre className="template__code">{EXAMPLE_CSV}</pre>
      <a className="template__link" href={EXAMPLE_CSV_HREF} download={EXAMPLE_CSV_FILENAME}>
        {t.downloadTemplate}
      </a>
    </section>
  );
}
