import type { LoadResult } from '../domain/types';
import { parseCsv } from './csvSchema';

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file, 'UTF-8');
  });
}

export async function loadCsvFile(file: File): Promise<LoadResult> {
  try {
    return parseCsv(await readFileAsText(file));
  } catch {
    return {
      status: 'error',
      error: { kind: 'read-error', message: 'Could not read the selected file. Please try again.' },
    };
  }
}
