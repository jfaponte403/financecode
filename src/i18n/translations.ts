export type Language = 'en' | 'es';

export type Translations = {
  intro: string;
  languageButton: string;
  uploadCsvAria: string;
  dropzoneTitle: string;
  dropzoneHint: string;
  chooseCsv: string;
  loading: string;
  summaryAria: string;
  income: string;
  expenses: string;
  balance: string;
  countLabel: string;
  transactions: (count: number) => string;
  mainCategoriesTitle: string;
  basic: string;
  wish: string;
  investing: string;
  topExpenseTitle: string;
  topIncomeTitle: string;
  noExpenses: string;
  noIncome: string;
  categoryChartTitle: string;
  monthlyChartTitle: string;
  categoryReviewTitle: string;
  subcategoryBreakdown: string;
  genericSubcategory: string;
  backToDashboard: string;
  monthlySpendTitle: string;
  monthLabel: string;
  monthlyAmountLabel: string;
  totalLabel: string;
  filtersTitle: string;
  filterCategory: string;
  allCategories: string;
  filterMonth: string;
  allMonths: string;
  filterDate: string;
  filterSearch: string;
  searchPlaceholder: string;
  clearFilters: string;
  sortBy: string;
  sortDateDesc: string;
  sortDateAsc: string;
  sortAmountDesc: string;
  sortAmountAsc: string;
  tableDescription: string;
  tableSubcategory: string;
  tableAmount: string;
  noTransactionsMatch: string;
  uploadAnother: string;
  uploadAnotherAria: string;
  removeFile: string;
  templateTitle: string;
  templateDescription: string;
  downloadTemplate: string;
  missingColumns: (columns: string) => string;
  parseError: (message: string) => string;
  readError: string;
  notFound: string;
  themeDark: string;
  themeLight: string;
  themeLabel: string;
};

export const translations: Record<Language, Translations> = {
  en: {
    intro: 'Upload a CSV to load your financial summary in COP.',
    languageButton: 'Español',
    uploadCsvAria: 'Upload CSV',
    dropzoneTitle: 'Drag and drop your CSV file here',
    dropzoneHint: 'or choose a file to load your financial summary',
    chooseCsv: 'Choose CSV',
    loading: 'Loading CSV.',
    summaryAria: 'Financial summary',
    income: 'Income',
    expenses: 'Expenses',
    balance: 'Balance',
    countLabel: 'Transactions',
    transactions: (count) => `${count} transactions`,
    mainCategoriesTitle: 'Expenses by main category',
    basic: 'Basic',
    wish: 'Wish',
    investing: 'Investing',
    topExpenseTitle: 'Most expensive cost',
    topIncomeTitle: 'Highest income',
    noExpenses: 'No expenses',
    noIncome: 'No income',
    categoryChartTitle: 'Income and expenses by main category',
    monthlyChartTitle: 'Income vs Expenses by month',
    categoryReviewTitle: 'Category review',
    subcategoryBreakdown: 'Split by subcategory',
    genericSubcategory: 'Generic',
    backToDashboard: 'Back to dashboard',
    monthlySpendTitle: 'Spending by month',
    monthLabel: 'Month',
    monthlyAmountLabel: 'Monthly amount',
    totalLabel: 'Total',
    filtersTitle: 'Filters',
    filterCategory: 'Category',
    allCategories: 'All categories',
    filterMonth: 'Month',
    allMonths: 'All months',
    filterDate: 'Date',
    filterSearch: 'Search',
    searchPlaceholder: 'Description, food, motorbike...',
    clearFilters: 'Clear filters',
    sortBy: 'Sort by',
    sortDateDesc: 'Newest first',
    sortDateAsc: 'Oldest first',
    sortAmountDesc: 'Highest amount',
    sortAmountAsc: 'Lowest amount',
    tableDescription: 'Description',
    tableSubcategory: 'Subcategory',
    tableAmount: 'Amount',
    noTransactionsMatch: 'No transactions match the current filters.',
    uploadAnother: 'Upload another CSV',
    uploadAnotherAria: 'Upload another CSV file',
    removeFile: 'Remove file',
    templateTitle: "Don't have a CSV?",
    templateDescription:
      'Categories: basic, wish, investing (gastos) and income. Subcategory is free text (e.g. food, motorbike) or none. Amounts are positive COP integers (0 allowed); dates as YYYY-MM-DD or 1 ene 2027.',
    downloadTemplate: 'Download blank CSV template',
    missingColumns: (columns) =>
      `Missing required column(s): ${columns}. Expected: date, description, category, subcategory, amount.`,
    parseError: (message) => `Could not parse the CSV: ${message}`,
    readError: 'Could not read the selected file. Please try again.',
    notFound: 'Page not found. Go to',
    themeDark: 'Dark mode',
    themeLight: 'Light mode',
    themeLabel: 'Theme',
  },
  es: {
    intro: 'Sube un CSV para ver tu resumen financiero en COP.',
    languageButton: 'English',
    uploadCsvAria: 'Subir CSV',
    dropzoneTitle: 'Arrastra y suelta tu archivo CSV aquí',
    dropzoneHint: 'o elige un archivo para cargar tu resumen financiero',
    chooseCsv: 'Elegir CSV',
    loading: 'Cargando CSV.',
    summaryAria: 'Resumen financiero',
    income: 'Ingresos',
    expenses: 'Gastos',
    balance: 'Balance',
    countLabel: 'Transacciones',
    transactions: (count) => `${count} transacciones`,
    mainCategoriesTitle: 'Gastos por categoría principal',
    basic: 'Esenciales',
    wish: 'Deseos',
    investing: 'Inversiones',
    topExpenseTitle: 'Gasto más caro',
    topIncomeTitle: 'Ingreso más alto',
    noExpenses: 'Sin gastos',
    noIncome: 'Sin ingresos',
    categoryChartTitle: 'Ingresos y gastos por categoría principal',
    monthlyChartTitle: 'Ingresos vs gastos por mes',
    categoryReviewTitle: 'Revisión de categoría',
    subcategoryBreakdown: 'Distribución por subcategoría',
    genericSubcategory: 'General',
    backToDashboard: 'Volver al resumen',
    monthlySpendTitle: 'Gasto por mes',
    monthLabel: 'Mes',
    monthlyAmountLabel: 'Monto del mes',
    totalLabel: 'Total',
    filtersTitle: 'Filtros',
    filterCategory: 'Categoría',
    allCategories: 'Todas las categorías',
    filterMonth: 'Mes',
    allMonths: 'Todos los meses',
    filterDate: 'Fecha',
    filterSearch: 'Buscar',
    searchPlaceholder: 'Descripción, comida, transporte...',
    clearFilters: 'Limpiar filtros',
    sortBy: 'Ordenar por',
    sortDateDesc: 'Más recientes',
    sortDateAsc: 'Más antiguos',
    sortAmountDesc: 'Mayor monto',
    sortAmountAsc: 'Menor monto',
    tableDescription: 'Descripción',
    tableSubcategory: 'Subcategoría',
    tableAmount: 'Monto',
    noTransactionsMatch: 'Ninguna transacción coincide con los filtros.',
    uploadAnother: 'Subir otro CSV',
    uploadAnotherAria: 'Subir otro archivo CSV',
    removeFile: 'Quitar archivo',
    templateTitle: '¿No tienes un CSV?',
    templateDescription:
      'Categorías: basic, wish, investing (gastos) e income. La subcategoría es texto libre (ej. comida, transporte) o none. Montos enteros positivos en COP (se permite 0); fechas como YYYY-MM-DD o 1 ene 2027.',
    downloadTemplate: 'Descargar plantilla CSV vacía',
    missingColumns: (columns) =>
      `Faltan columnas obligatorias: ${columns}. Se esperan: date, description, category, subcategory, amount.`,
    parseError: (message) => `No se pudo analizar el CSV: ${message}`,
    readError: 'No se pudo leer el archivo seleccionado. Inténtalo de nuevo.',
    notFound: 'Página no encontrada. Ve a',
    themeDark: 'Modo oscuro',
    themeLight: 'Modo claro',
    themeLabel: 'Tema',
  },
};
