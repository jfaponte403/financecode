import Papa from 'papaparse';
import type { Category, LoadResult, Transaction } from '../domain/types';

export const REQUIRED_COLUMNS = [
  'date',
  'description',
  'category',
  'subcategory',
  'amount',
] as const;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const SPANISH_DATE = /^(\d{1,2})\s+([a-z]{3})\.?\s+(\d{4})$/i;
const COP_INTEGER = /^\d+(\.0+)?$/;

const SPANISH_MONTHS: Record<string, number> = {
  ene: 1,
  feb: 2,
  mar: 3,
  abr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  ago: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dic: 12,
};

const CATEGORIES: Record<string, Category> = {
  basic: 'basic',
  basico: 'basic',
  wish: 'wish',
  investing: 'investing',
  income: 'income',
};

function normalizeHeader(header: string): string {
  return header.replace(/^\uFEFF/, '').trim().toLowerCase();
}

function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function parseDateToIso(rawDate: string): string | null {
  if (isValidIsoDate(rawDate)) return rawDate;

  const match = SPANISH_DATE.exec(rawDate);
  if (!match) return null;

  const day = Number(match[1]);
  const month = SPANISH_MONTHS[match[2].toLowerCase()];
  const year = Number(match[3]);
  if (!month) return null;

  const iso = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return isValidIsoDate(iso) ? iso : null;
}

function parseCategory(rawCategory: string): Category | null {
  return CATEGORIES[rawCategory.trim().toLowerCase()] ?? null;
}

function parseCopAmount(rawAmount: string): number | null {
  if (!COP_INTEGER.test(rawAmount)) return null;
  const amount = Number(rawAmount);
  return Number.isSafeInteger(amount) ? amount : null;
}

export function parseCsv(text: string): LoadResult {
  const parsed = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: normalizeHeader,
  });

  const found = parsed.meta.fields ?? [];
  const missing = REQUIRED_COLUMNS.filter((column) => !found.includes(column));
  if (missing.length > 0) {
    return {
      status: 'error',
      error: {
        kind: 'invalid-headers',
        message: `Missing required column(s): ${missing.join(', ')}. Expected: ${REQUIRED_COLUMNS.join(', ')}.`,
        missing: [...missing],
        found,
        expected: [...REQUIRED_COLUMNS],
      },
    };
  }

  if (parsed.errors.length > 0 && parsed.data.length === 0) {
    return {
      status: 'error',
      error: { kind: 'parse-error', message: parsed.errors[0].message },
    };
  }

  const transactions: Transaction[] = [];
  const skippedRows: number[] = [];

  parsed.data.forEach((row, index) => {
    const date = parseDateToIso((row.date ?? '').trim());
    const description = (row.description ?? '').trim();
    const category = parseCategory(row.category ?? '');
    const subcategory = (row.subcategory ?? '').trim() || 'none';
    const amount = parseCopAmount((row.amount ?? '').trim());

    if (!date || !category || amount === null) {
      skippedRows.push(index + 2);
      return;
    }

    transactions.push({ id: String(index), date, description, category, subcategory, amount });
  });

  return { status: 'ready', transactions, skippedRows };
}
