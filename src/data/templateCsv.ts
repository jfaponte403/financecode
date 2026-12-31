export const EXAMPLE_CSV = [
  'date,description,category,subcategory,amount',
  '2027-01-01,no tiene costo,basic,none,0',
  '2027-01-01,no tiene costo,basic,none,30000',
  '2027-01-05,Claro Movil,basic,internet,42500',
  '2027-01-07,Comida,wish,food,35000',
  '2027-01-08,Gasolina,basic,motorbike,60000',
  '2027-01-10,SP500,investing,none,341500',
  '2027-01-15,Sueldo,income,none,5000000',
].join('\n');

export const EXAMPLE_CSV_FILENAME = 'example.csv';
export const EXAMPLE_CSV_HREF = `data:text/csv;charset=utf-8,${encodeURIComponent(EXAMPLE_CSV)}`;
