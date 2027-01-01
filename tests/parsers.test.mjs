import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseCsv, parseCsvFile, parseJson, parseJsonFile, parseXml, parseXmlFile } from '../src/parsers/index.ts';

test('CSV reads quoted commas, escaped quotes, newlines, empty values and BOM', () => {
  assert.deepEqual(parseCsv('\ufeffname,note\r\n"Honey, raw","He said ""yes"""\r\nWax,"line1\nline2"\r\nJam,\r\n'), [
    { name: 'Honey, raw', note: 'He said "yes"' }, { name: 'Wax', note: 'line1\nline2' }, { name: 'Jam', note: '' }
  ]);
  assert.deepEqual(parseCsv('name,price\n'), []);
});

test('CSV reports empty, inconsistent and malformed input', () => {
  for (const text of ['', '  ', 'name,,price\na,b,c', 'a,a\n1,2', 'a,b\n1', 'a\n"unclosed', '__proto__,a\nx,y']) {
    assert.throws(() => parseCsv(text), /Invalid CSV/);
  }
});

test('JSON handles all JSON value types and BOM', () => {
  assert.deepEqual(parseJson('\ufeff{"s":"honey","n":1.5,"b":true,"a":[null,false,{"x":2}]}'), {s:'honey',n:1.5,b:true,a:[null,false,{x:2}]});
  assert.equal(parseJson('null'), null);
  assert.equal(parseJson('42'), 42);
  assert.equal(parseJson('"text"'), 'text');
});

test('JSON rejects empty and malformed data', () => {
  for (const text of ['', ' ', '{"a":}', '{bad}', '[1,]']) assert.throws(() => parseJson(text), /Invalid JSON/);
});

test('XML handles nesting, attributes, repetitions, entities, namespaces and empty elements', () => {
  assert.deepEqual(parseXml('<shop id="01"><item><name>A &amp; B</name></item><item><name>Wax</name></item><empty/><ns:x xmlns:ns="urn:x">10</ns:x></shop>'), {
    shop: {item:[{name:'A & B'},{name:'Wax'}], empty:'', 'ns:x':{'#text':'10','@_xmlns:ns':'urn:x'}, '@_id':'01'}
  });
});

test('XML reports invalid documents and rejects DTDs', () => {
  for (const text of ['', ' ', '<a><b></a>', '<a>', '<a></a><b></b>', '<!DOCTYPE x><x/>']) assert.throws(() => parseXml(text), /Invalid XML/);
});

test('XML accepts a declaration with attributes and ignores formatting whitespace', () => {
  const result = parseXml('<?xml version="1.0" encoding="utf-8"?>\n<!-- store -->\n<shop>\n  <item>Honey</item>\n  <item>Wax</item>\n</shop>');
  assert.deepEqual(result.shop, { item: ['Honey', 'Wax'] });
  assert.deepEqual(result['?xml'], { '@_version': '1.0', '@_encoding': 'utf-8' });
  assert.throws(() => parseXml('<?xml version="1.0"?><shop/><other/>'), /Invalid XML/);
});

test('parsers read files and report file errors', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'parser-test-'));
  try {
    const csv = join(dir,'test.csv'), json = join(dir,'test.json'), xml = join(dir,'test.xml');
    await Promise.all([writeFile(csv, 'name\nHoney\n'), writeFile(json, '[1,true]'), writeFile(xml, '<root><name>Honey</name></root>')]);
    assert.deepEqual(await parseCsvFile(csv), [{name:'Honey'}]);
    assert.deepEqual(await parseJsonFile(json), [1,true]);
    assert.deepEqual(await parseXmlFile(xml), {root:{name:'Honey'}});
    for (const parseFile of [parseCsvFile,parseJsonFile,parseXmlFile]) await assert.rejects(parseFile(join(dir,'missing')), /Could not read file/);
  } finally { await rm(dir,{recursive:true,force:true}); }
});

test('example store files parse successfully', async () => {
  assert.equal((await parseCsvFile('src/data/sample.csv')).length, 2);
  assert.equal((await parseJsonFile('src/data/sample.json')).store, 'Al Shatha');
  assert.equal((await parseXmlFile('src/data/sample.xml')).store['@_name'], 'Al Shatha');
});
