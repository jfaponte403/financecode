import { describe, expect, it } from 'vitest';
import { EXAMPLE_CSV } from './templateCsv';

describe('EXAMPLE_CSV template', () => {
  it('contains only the required column headers, ready for the user to fill in', () => {
    expect(EXAMPLE_CSV).toBe('date,description,category,subcategory,amount');
  });
});
