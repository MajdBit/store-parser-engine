import { parse } from 'csv-parse/sync';
import { readTextFile } from './readFile.ts';

export type CsvRow = Record<string, string>;

/** First row is the header. CSV field values are preserved as strings. */
export function parseCsv(text: string): CsvRow[] {
  if (!text.trim()) throw new Error('Invalid CSV: file is empty');
  try {
    return parse(text, {
      bom: true,
      skip_empty_lines: true,
      columns(headers: string[]) {
        if (headers.some((header) => !header.trim())) throw new Error('column names must not be empty');
        if (new Set(headers).size !== headers.length) throw new Error('column names must be unique');
        if (headers.some((header) => ['__proto__', 'constructor', 'prototype'].includes(header))) {
          throw new Error('unsafe column name');
        }
        return headers;
      }
    }) as CsvRow[];
  } catch (error) {
    throw new Error(`Invalid CSV: ${(error as Error).message}`, { cause: error });
  }
}

export async function parseCsvFile(path: string): Promise<CsvRow[]> {
  return parseCsv(await readTextFile(path));
}
