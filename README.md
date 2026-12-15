# SE2 — File Parser Engine

A TypeScript/Node.js project developed for the Software Engineering Excellence (SE2) course. It reads and writes CSV, JSON and XML files, selects the appropriate reader by file extension, and logs processing results using Winston.

## Features

- CSV: two-dimensional string arrays, optional headers, whitespace trimming, empty-line skipping and CSV serialization.
- JSON: objects, arrays, strings, numbers, booleans and null; nested data and formatted serialization.
- XML: nested elements, repeated elements, attributes, validation and formatted serialization. Tag values are preserved as strings.
- Engine: case-insensitive extension selection, unsupported-format rejection, sequential processing of the three sample datasets and error logging.
- Build: ESLint checks and TypeScript compilation.
- Testing: Jest unit tests and HTML coverage reports. See [Testing README](src/test/README.md).

## Project structure

```text
SE2/
├── src/
│   ├── config/
│   │   └── index.ts
│   ├── data/
│   │   ├── cake orders.csv
│   │   ├── book orders.json
│   │   └── toy orders.xml
│   ├── parsers/
│   │   ├── csvParser.ts
│   │   ├── jsonParser.ts
│   │   └── xmlParser.ts
│   ├── test/
│   │   ├── csvParser.test.ts
│   │   ├── jsonParser.test.ts
│   │   ├── xmlParser.test.ts
│   │   ├── index.test.ts
│   │   ├── tsconfig.json
│   │   └── README.md
│   ├── util/
│   │   └── logger.ts
│   └── index.ts
├── eslint.config.mjs
├── jest.config.ts
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

Generated directories include `build/`, `coverage/` and `logs/`.

## Getting started

Use Node.js and npm. The development environment used for this project has TypeScript 5.9.3, targets ES2022 and uses CommonJS. From the project root, install dependencies using the committed lockfile:

```sh
npm ci
```

Keep the sample datasets under `src/data/`. If local environment settings are needed, configure them according to `src/config/index.ts`; do not commit secrets in `.env`.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run the application using tsx watch mode. |
| `npm run lint` | Check source code with ESLint. |
| `npm run build` | Clean, lint and compile the application into `build/`. |
| `npm start` | Build and run the compiled application. |
| `npm test` | Run all Jest tests serially and collect coverage. |
| `npm audit --omit=dev` | Audit production dependencies. |

Run the commands from the project root because the dataset paths are relative to that directory.

## Parser API

| Function | Result / behavior |
| --- | --- |
| `readCSVFile(filePath, includeHeaders = false)` | `Promise<string[][]>`; removes the first row unless headers are requested. |
| `writeCSVFile(filePath, data)` | `Promise<void>`; writes a two-dimensional string array as CSV. |
| `readJSONFile(filePath)` | `Promise<unknown>`; parses JSON and preserves its native data types. |
| `writeJSONFile(filePath, data)` | `Promise<void>`; serializes JSON with two-space indentation. |
| `readXMLFile(filePath)` | `Promise<unknown>`; validates and parses XML. |
| `writeXMLFile(filePath, data)` | `Promise<void>`; builds, validates and writes formatted XML. |
| `parseFile(filePath)` | `Promise<unknown>`; selects the CSV, JSON or XML reader by extension. |

The engine's `main()` processes the three sample datasets, logs the parsed results and continues to the next file if processing fails. A failure sets `process.exitCode` to `1`. Writers are available through their individual parser modules; the engine currently dispatches readers only.

## Dependencies

| Dependency | Role |
| --- | --- |
| csv-parse / csv-stringify | CSV reading and writing |
| fast-xml-parser | XML validation, parsing and building |
| winston | Console and file logging |
| dotenv | Environment configuration |
| typescript / tsx | Compilation and development execution |
| ESLint / typescript-eslint | Static code checks |
| Jest / ts-jest / ts-node | Testing and TypeScript test/configuration support |

## Verification results

Reported local results on 15 December 2026:

| Check | Result |
| --- | --- |
| Unit tests | 78/78 passed across 4 suites |
| Global statement coverage | 80.41% (minimum 75%) |
| Global function coverage | 92.30% (minimum 80%) |
| Combined parser statement coverage | 98.21% |
| Combined parser function coverage | 100% |
| Build and lint | Passed |
| Production dependency audit | 0 known vulnerabilities reported |

## Known limitations

- Generic parsers validate format rather than order-specific schemas. Missing CSV columns are tested; missing required fields in otherwise valid JSON/XML orders are not explicitly validated or tested.
- The logger and configuration modules are not directly covered by unit tests.
- The last full dependency audit reported 18 moderate vulnerabilities in development dependency chains involving glob and minimatch. Production-only audit reported zero. Recheck periodically; do not assume a clean production audit makes development tooling risk-free.
- Jest emits a non-blocking ES module configuration warning. Serial test execution avoids the observed parallel worker termination warning but its root cause has not been established.

## Repository hygiene

Keep `package-lock.json` under version control. Normally exclude `node_modules/`, `build/`, `coverage/`, `logs/` and `.env` from version control. If the instructor requires generated reports or logs, submit them separately as requested.
