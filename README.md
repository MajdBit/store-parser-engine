# Store parser engine

A TypeScript project that reads CSV, JSON and XML store data and returns JavaScript values. The parsers accept text or a file path, so they can be used independently or imported from `src/parsers/index.ts`.

## Requirements and setup

Install Node.js 22.18 or newer. In this folder, run:

```bash
npm ci
npm run typecheck
npm test
npm run test:coverage
```

The project uses Node's built-in test runner and coverage report. Tests use sample data, temporary files and all three original assignment datasets in `src/data`. The assignment datasets are included unchanged, without the ZIP's macOS metadata.

| File | Orders |
| --- | ---: |
| `cake orders.csv` | 263 |
| `book orders.json` | 350 |
| `toy orders.xml` | 250 |

Integration tests verify every order's fields, ID, record count, total quantity and total order value.

## Usage

```typescript
import { parseCsvFile, parseJsonFile, parseXmlFile } from './src/parsers/index.ts';

const csvRows = await parseCsvFile('src/data/sample.csv');
const jsonData = await parseJsonFile('src/data/sample.json');
const xmlData = await parseXmlFile('src/data/sample.xml');
console.log(csvRows, jsonData, xmlData);
```

The equivalent functions `parseCsv`, `parseJson` and `parseXml` accept text directly. File-reading functions return promises. Invalid input and unreadable files throw errors with a description.

## Data conventions

- CSV uses the first row as column names and returns an array of objects. Every field stays a string, including numbers and empty fields. Blank column names, duplicate column names and rows with the wrong number of fields cause errors. Header-only files return an empty array.
- JSON returns any valid JSON value, including arrays, objects, strings, numbers, booleans and `null`. Its TypeScript return type is `unknown`, so application code should validate its expected structure before using it.
- XML keeps element and attribute values as strings, trimming surrounding whitespace and ignoring indentation. Attributes have an `@_` prefix, repeated siblings become arrays and text alongside attributes uses `#text`. The root element remains in the result. XML declarations may appear under `?xml`. DTDs are rejected. The object format does not preserve the ordering of mixed text and child elements, so it is intended for structured store data rather than documents where that ordering matters.
- The parsers check syntax and CSV row structure. Integration tests check required fields for the supplied store datasets. The generic parsing functions do not enforce store-specific schemas.

## Suggested pull request description

Add CSV, JSON and XML parsers for store data, with file-reading errors and malformed-input handling. Add automated tests covering valid input, nested data and edge cases.

Validation: `npm run typecheck` and `npm run test:coverage`.
