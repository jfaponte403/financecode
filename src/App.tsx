import { useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { CsvTemplate } from './components/CsvTemplate';
import { CsvUploader } from './components/CsvUploader';
import { Dashboard } from './components/Dashboard';
import { loadCsvFile } from './data/csvLoader';
import type { CsvLoadError, Transaction } from './domain/types';
import { translations } from './i18n/translations';
import type { Language, Translations } from './i18n/translations';

type LoadState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; loadId: number; transactions: Transaction[] }
  | { status: 'error'; error: CsvLoadError };

const HOME_PATHS = new Set(['/', '/home']);
const SAVED_TRANSACTIONS_KEY = 'financecode:last-uploaded-transactions';

function isTransaction(value: unknown): value is Transaction {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.date === 'string' &&
    typeof item.description === 'string' &&
    (item.category === 'basic' || item.category === 'wish' || item.category === 'investing' || item.category === 'income') &&
    typeof item.subcategory === 'string' &&
    typeof item.amount === 'number' &&
    Number.isFinite(item.amount) &&
    item.amount >= 0
  );
}

function readSavedTransactions(): Transaction[] | null {
  try {
    const saved = window.localStorage.getItem(SAVED_TRANSACTIONS_KEY);
    if (!saved) return null;
    const parsed: unknown = JSON.parse(saved);
    if (Array.isArray(parsed) && parsed.every(isTransaction)) return parsed;
    window.localStorage.removeItem(SAVED_TRANSACTIONS_KEY);
  } catch {
    try {
      window.localStorage.removeItem(SAVED_TRANSACTIONS_KEY);
    } catch {
      // Storage can be unavailable in restricted browser contexts.
    }
  }
  return null;
}

function formatError(error: CsvLoadError, t: Translations): string {
  switch (error.kind) {
    case 'invalid-headers':
      return t.missingColumns(error.missing.join(', '));
    case 'parse-error':
      return t.parseError(error.message);
    case 'read-error':
      return t.readError;
  }
}

export function App(): ReactElement {
  const [language, setLanguage] = useState<Language>('en');
  const [state, setState] = useState<LoadState>(() => {
    const transactions = readSavedTransactions();
    return transactions === null
      ? { status: 'idle' }
      : { status: 'ready', loadId: 0, transactions };
  });
  const loadCounter = useRef(0);
  const t = translations[language];

  if (!HOME_PATHS.has(window.location.pathname)) {
    return (
      <main className="app">
        <h1>financecode</h1>
        <p>
          {t.notFound} <a href="/">/home</a>.
        </p>
      </main>
    );
  }

  const handleFile = (file: File): void => {
    setState({ status: 'loading' });
    void loadCsvFile(file).then((result) => {
      if (result.status === 'error') {
        setState({ status: 'error', error: result.error });
        return;
      }
      loadCounter.current += 1;
      try {
        window.localStorage.setItem(SAVED_TRANSACTIONS_KEY, JSON.stringify(result.transactions));
      } catch {
        // Keep the current dashboard usable when browser storage is unavailable or full.
      }
      setState({
        status: 'ready',
        loadId: loadCounter.current,
        transactions: result.transactions,
      });
    });
  };

  const isReady = state.status === 'ready';

  return (
    <main className="app">
      <header className="app__header">
        <div>
          <h1>financecode</h1>
          <p>{t.intro}</p>
        </div>
        <button
          type="button"
          className="language-button"
          onClick={() => setLanguage(language === 'en' ? 'es' : 'en')}
        >
          {t.languageButton}
        </button>
      </header>

      {!isReady && (
        <>
          <CsvUploader onFile={handleFile} t={t} />
          <CsvTemplate t={t} />
        </>
      )}

      {state.status === 'loading' && <p role="status">{t.loading}</p>}
      {state.status === 'error' && (
        <p role="alert" className="error">{formatError(state.error, t)}</p>
      )}
      {state.status === 'ready' && (
        <Dashboard
          key={state.loadId}
          transactions={state.transactions}
          t={t}
          language={language}
          onFile={handleFile}
        />
      )}
    </main>
  );
}
