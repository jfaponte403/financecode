export const EXAMPLE_CSV = [
  'date,description,category,subcategory,amount',
].join('\n');

export const EXAMPLE_CSV_FILENAME = 'template.csv';
export const EXAMPLE_CSV_HREF = `data:text/csv;charset=utf-8,${encodeURIComponent(EXAMPLE_CSV)}`;
