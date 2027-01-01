import { XMLParser, XMLValidator } from 'fast-xml-parser';
import { readTextFile } from './readFile.ts';

/** Attributes use @_ prefixes. Repeated children become arrays. Values remain strings. */
export function parseXml(text: string): Record<string, unknown> {
  if (!text.trim()) throw new Error('Invalid XML: file is empty');
  // DTDs and custom entities are excluded from this data format.
  if (/<!DOCTYPE\b/i.test(text)) throw new Error('Invalid XML: DOCTYPE is not supported');
  const validation = XMLValidator.validate(text);
  if (validation !== true) {
    throw new Error(`Invalid XML: ${validation.err.msg} (line ${validation.err.line}, column ${validation.err.col})`);
  }
  const options = { ignoreAttributes: false, attributeNamePrefix: '@_', parseTagValue: false, parseAttributeValue: false, trimValues: true, processEntities: true };
  const ordered = new XMLParser({ ...options, preserveOrder: true }).parse(text) as Record<string, unknown>[];
  const roots = ordered.filter((node) => Object.keys(node).some((key) => key !== ':@' && !key.startsWith('?') && !key.startsWith('#')));
  if (roots.length !== 1) throw new Error('Invalid XML: expected one root element');
  return new XMLParser(options).parse(text) as Record<string, unknown>;
}

export async function parseXmlFile(path: string): Promise<Record<string, unknown>> {
  return parseXml(await readTextFile(path));
}
