import { describe, expect, it } from 'vitest';
import { parseCsv } from './csvSchema';

describe('parseCsv with the COP category/subcategory schema', () => {
  it('requires date, description, category, subcategory, and amount headers', () => {
    const result = parseCsv('date,description,category,amount\n2027-01-01,Test,basic,30000');

    expect(result.status).toBe('error');
    if (result.status === 'error' && result.error.kind === 'invalid-headers') {
      expect(result.error.missing).toEqual(['subcategory']);
      expect(result.error.expected).toEqual([
        'date',
        'description',
        'category',
        'subcategory',
        'amount',
      ]);
    } else {
      throw new Error('Expected invalid-headers error');
    }
  });

  it('parses the user example values (description, category, subcategory, amount, date)', () => {
    const csv = [
      'date,description,category,subcategory,amount',
      '2027-01-01,no tiene costo,basic,none,30000',
      '1 ene 2027,no tiene costo,basic,none,0',
    ].join('\n');

    const result = parseCsv(csv);

    expect(result).toEqual({
      status: 'ready',
      skippedRows: [],
      transactions: [
        {
          id: '0',
          date: '2027-01-01',
          description: 'no tiene costo',
          category: 'basic',
          subcategory: 'none',
          amount: 30000,
        },
        {
          id: '1',
          date: '2027-01-01',
          description: 'no tiene costo',
          category: 'basic',
          subcategory: 'none',
          amount: 0,
        },
      ],
    });
  });

  it('normalizes category case/whitespace and defaults empty subcategory to none', () => {
    const csv = [
      'Date,Description,Category,Subcategory,Amount',
      '2027-01-02,Claro Movil, Basic , Internet ,42500',
      '2027-01-03,Gasolina,WISH,motorbike,60000',
      '2027-01-04,SP500,Investing,,341500',
      '2027-01-05,Sueldo,INCOME,salario,5000000',
    ].join('\n');

    const result = parseCsv(csv);

    expect(result.status).toBe('ready');
    if (result.status === 'ready') {
      expect(result.skippedRows).toEqual([]);
      expect(result.transactions.map((t) => [t.category, t.subcategory])).toEqual([
        ['basic', 'Internet'],
        ['wish', 'motorbike'],
        ['investing', 'none'],
        ['income', 'salario'],
      ]);
    }
  });

  it('accepts Spanish month abbreviations ene-dic case-insensitively and validates real dates', () => {
    const csv = [
      'date,description,category,subcategory,amount',
      '1 ene 2027,A,basic,none,1000',
      '15 Feb 2027,B,basic,none,1000',
      '3 mar 2027,C,basic,none,1000',
      '4 ABR 2027,D,basic,none,1000',
      '5 may 2027,E,basic,none,1000',
      '6 jun. 2027,F,basic,none,1000',
      '7 jul 2027,G,basic,none,1000',
      '8 ago 2027,H,basic,none,1000',
      '9 sep 2027,I,basic,none,1000',
      '10 oct 2027,J,basic,none,1000',
      '11 nov 2027,K,basic,none,1000',
      '31 dic 2027,L,basic,none,1000',
      '29 feb 2027,LeapInvalid,basic,none,1000',
      '31 feb 2027,Impossible,basic,none,1000',
      '2027-02-30,InvalidIso,basic,none,1000',
    ].join('\n');

    const result = parseCsv(csv);

    expect(result.status).toBe('ready');
    if (result.status === 'ready') {
      expect(result.transactions.map((t) => t.date)).toEqual([
        '2027-01-01',
        '2027-02-15',
        '2027-03-03',
        '2027-04-04',
        '2027-05-05',
        '2027-06-06',
        '2027-07-07',
        '2027-08-08',
        '2027-09-09',
        '2027-10-10',
        '2027-11-11',
        '2027-12-31',
      ]);
      expect(result.skippedRows).toEqual([14, 15, 16]);
    }
  });

  it('allows 0 COP and skips negative, decimal, or non-numeric amounts and unknown categories', () => {
    const csv = [
      'date,description,category,subcategory,amount',
      '2027-01-01,Free,basic,none,0',
      '2027-01-02,Negative,basic,none,-30000',
      '2027-01-03,Decimal,basic,none,30000.50',
      '2027-01-04,Symbols,basic,none,$30000',
      '2027-01-05,Empty,basic,none,',
      '2027-01-06,BadCategory,food,none,30000',
      '2027-01-07,BlankCategory,,none,30000',
    ].join('\n');

    const result = parseCsv(csv);

    expect(result.status).toBe('ready');
    if (result.status === 'ready') {
      expect(result.transactions).toHaveLength(1);
      expect(result.transactions[0].amount).toBe(0);
      expect(result.skippedRows).toEqual([3, 4, 5, 6, 7, 8]);
    }
  });

  it('handles quoted commas, CRLF, and UTF-8 BOM', () => {
    const csv =
      '\uFEFFdate,description,category,subcategory,amount\r\n2027-01-01,"Almuerzo, Café",wish,food,25000\r\n';

    const result = parseCsv(csv);

    expect(result.status).toBe('ready');
    if (result.status === 'ready') {
      expect(result.transactions[0]).toMatchObject({
        description: 'Almuerzo, Café',
        category: 'wish',
        subcategory: 'food',
        amount: 25000,
      });
    }
  });
});
