import { readFile } from 'node:fs/promises';

export async function readTextFile(path: string): Promise<string> {
  try {
    return await readFile(path, 'utf8');
  } catch (error) {
    throw new Error(`Could not read file "${path}": ${(error as Error).message}`, { cause: error });
  }
}
