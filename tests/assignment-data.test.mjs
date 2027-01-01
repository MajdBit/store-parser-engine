import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { parseCsvFile, parseJsonFile, parseXmlFile } from '../src/parsers/index.ts';

const dataFile = (filename) => fileURLToPath(new URL(`../src/data/${filename}`, import.meta.url));

function checkOrders(rows, idKey, fields, firstId, lastId, quantity, value) {
  assert.ok(Array.isArray(rows));
  assert.equal(rows.length, lastId - firstId + 1);
  assert.equal(new Set(rows.map((row) => row[idKey])).size, rows.length);
  rows.forEach((row, i) => {
    assert.deepEqual(Object.keys(row).sort(), [...fields].sort());
    assert.equal(row[idKey], String(firstId + i));
    assert.ok(Number.isFinite(Number(row.Price)));
    assert.ok(Number.isInteger(Number(row.Quantity)));
  });
  assert.equal(rows.reduce((sum, row) => sum + Number(row.Quantity), 0), quantity);
  assert.equal(rows.reduce((sum, row) => sum + Number(row.Price) * Number(row.Quantity), 0), value);
}

test('assignment cake CSV preserves all 263 orders and their fields', async () => {
  const rows = await parseCsvFile(dataFile('cake orders.csv'));
  checkOrders(rows, 'id', ['id', 'Type', 'Flavor', 'Filling', 'Size', 'Layers',
    'Frosting Type', 'Frosting Flavor', 'Decoration Type', 'Decoration Color',
    'Custom Message', 'Shape', 'Allergies', 'Special Ingredients', 'Packaging Type',
    'Price', 'Quantity'], 0, 262, 787, 87277);
  assert.equal(rows[0].Type, 'Sponge');
  assert.equal(rows[0]['Custom Message'], 'Happy Birthday');
});

test('assignment book JSON preserves all 350 orders and their fields', async () => {
  const rows = await parseJsonFile(dataFile('book orders.json'));
  checkOrders(rows, 'Order ID', ['Order ID', 'Book Title', 'Author', 'Genre', 'Format',
    'Language', 'Publisher', 'Special Edition', 'Packaging', 'Price', 'Quantity'],
  2001, 2350, 1063, 57820);
  assert.equal(rows[0]['Book Title'], 'Edge of Eternity');
  assert.equal(rows[0].Price, '12');
});

test('assignment toy XML preserves all 250 nested orders and their fields', async () => {
  const document = await parseXmlFile(dataFile('toy orders.xml'));
  assert.ok(document['?xml']);
  const rows = document.data.row;
  checkOrders(rows, 'OrderID', ['OrderID', 'Type', 'AgeGroup', 'Brand', 'Material',
    'BatteryRequired', 'Educational', 'Price', 'Quantity'], 5001, 5250, 1115, 168061);
  assert.equal(rows[0].Type, 'Plush Toy');
  assert.equal(rows[0].AgeGroup, '13+');
});
