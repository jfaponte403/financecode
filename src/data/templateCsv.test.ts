import { describe, expect, it } from 'vitest';
import { parseCsv } from './csvSchema';
import { EXAMPLE_CSV } from './templateCsv';

describe('EXAMPLE_CSV template', () => {
  it('uses date,description,category,subcategory,amount headers and includes 0 and 30000 examples', () => {
    const lines = EXAMPLE_CSV.split('\n');

    expect(lines[0]).toBe('date,description,category,subcategory,amount');
    expect(lines).toContain('2027-01-01,no tiene costo,basic,none,0');
    expect(lines).toContain('2027-01-01,no tiene costo,basic,none,30000');
  });

  it('covers basic, wish, investing, and income with food and motorbike subcategory examples', () => {
    const result = parseCsv(EXAMPLE_CSV);

    expect(result.status).toBe('ready');
    if (result.status === 'ready') {
      expect(result.skippedRows).toEqual([]);
      const categories = new Set(result.transactions.map((t) => t.category));
      expect(categories).toEqual(new Set(['basic', 'wish', 'investing', 'income']));
      const subcategories = new Set(result.transactions.map((t) => t.subcategory));
      expect(subcategories.has('food')).toBe(true);
      expect(subcategories.has('motorbike')).toBe(true);
      expect(subcategories.has('none')).toBe(true);
    }
  });
});
