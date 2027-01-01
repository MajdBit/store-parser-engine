import { readTextFile } from './readFile.ts';

/** JSON may contain any valid JSON value, including arrays and primitives. */
export function parseJson(text: string): unknown {
  try {
    return JSON.parse(text.replace(/^\uFEFF/, '')) as unknown;
  } catch (error) {
    throw new Error(`Invalid JSON: ${(error as Error).message}`, { cause: error });
  }
}

export async function parseJsonFile(path: string): Promise<unknown> {
  return parseJson(await readTextFile(path));
}
