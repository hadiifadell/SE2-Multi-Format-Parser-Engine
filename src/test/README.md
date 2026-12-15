# SE2 — Unit Testing Guide

This guide documents the Jest tests for the CSV, JSON and XML parsers and the integrated application engine. For installation, application usage and architecture, see the [project README](../../README.md).

## Testing environment

The verified setup uses Jest 30.5.2, ts-jest 29.4.15, @types/jest 30.0.0, ts-node 10.9.2 and TypeScript 5.9.3. The configuration uses the Node.js environment, discovers `src/test/**/*.test.ts`, collects coverage from `src/**/*.ts` and excludes `src/test/**` from coverage. Tests have a separate TypeScript configuration to provide Node.js and Jest types without including tests in the production build.

The default npm test script is `jest --runInBand`. Serial execution is intentional for this small project.

## Run tests

Run all commands from the repository root after installing dependencies with `npm ci`.

```sh
npm test
```

Run an individual suite during development without enforcing global coverage thresholds:

```sh
npm test -- --runTestsByPath src/test/csvParser.test.ts --coverage=false
npm test -- --runTestsByPath src/test/jsonParser.test.ts --coverage=false
npm test -- --runTestsByPath src/test/xmlParser.test.ts --coverage=false
npm test -- --runTestsByPath src/test/index.test.ts --coverage=false
```

Additional diagnostic commands:

```sh
npx jest --listTests
npx jest --showConfig
npm test -- --detectOpenHandles
```

## Testing methodology

Each test follows Arrange, Act, Assert (AAA):

1. **Arrange:** prepare sample input, expected output and mock behavior.
2. **Act:** call the function under test; await asynchronous operations where appropriate.
3. **Assert:** compare the returned value, verify function calls or check that the promise rejects as expected.

Parser tests use `jest.spyOn()` on the Node.js filesystem promises API, with `mockResolvedValue()` and `mockRejectedValue()` to simulate successful and failed file operations. Actual parsing and serialization logic is retained. The original datasets are not modified by these tests.

Engine tests mock the parser modules and logger to isolate dispatch and application behavior. `beforeEach()` resets mocks; parser suites use `afterEach()` to restore filesystem spies. Main application tests restore the original `process.exitCode` after each test.

Assertions include `toEqual()`, `toBe()`, `toHaveBeenCalledWith()`, `toHaveBeenCalledTimes()`, `not.toHaveBeenCalled()`, `expect.stringContaining()` and `rejects.toThrow()`. Parameterized JSON primitive tests use `it.each()`.

## Test suites

| Suite | Reading / dispatch | Writing / application | Total |
| --- | ---: | ---: | ---: |
| csvParser.test.ts | 9 | 4 | 13 |
| jsonParser.test.ts | 14 | 9 | 23 |
| xmlParser.test.ts | 13 | 8 | 21 |
| index.test.ts | 12 | 9 | 21 |
| **Total** | **48** | **30** | **78** |

### CSV parser — 13 tests

- Reading (9): with headers, without headers, empty input, whitespace, empty lines, missing file, malformed quotes, inconsistent column counts and header-only input.
- Writing (4): valid data, empty data, escaping commas and filesystem failure.

### JSON parser — 23 tests

- Reading (14): objects, arrays, mixed data types, nested structures, empty objects/arrays, five primitive cases (string, number, true, false, null), empty input, malformed input and missing file.
- Writing (9): objects, arrays, nested structures, empty objects/arrays, null, undefined, circular references and filesystem failure.

### XML parser — 21 tests

- Reading (13): valid XML, multiple records, single record, nested elements, attributes, string preservation, whitespace, empty elements, entity decoding, empty input, malformed input, unclosed elements and missing file.
- Writing (8): valid XML, multiple records, nested elements, attributes, entity escaping, empty data rejection, invalid element names and filesystem failure.

### Integrated engine — 21 tests

- Dispatch (12): three supported extensions, three uppercase variants, unsupported extension, missing extension, empty path and error propagation from each parser.
- Main application (9): successful processing, success logs, parsed-data logs, individual parser failures, continuation after failure, failure exit code and successful exit code preservation.

## Coverage report

Last verified local run: 15 December 2026. All four suites passed, with 78 passing tests and no failures. The permanent serial test command completed in 0.98 seconds on that run; execution time varies by machine and cache state.

| Scope | Statements | Branches | Functions | Lines |
| --- | ---: | ---: | ---: | ---: |
| All files | 80.41% | 54.83% | 92.30% | 80.85% |
| src/index.ts | 95.83% | 83.33% | 100% | 95.83% |
| src/parsers (combined) | 98.21% | 92.30% | 100% | 100% |
| csvParser.ts | 95.65% | 85.71% | 100% | 100% |
| jsonParser.ts | 100% | 100% | 100% | 100% |
| xmlParser.ts | 100% | 100% | 100% | 100% |
| src/config/index.ts | 0% | 0% | 100%* | 0% |
| src/util/logger.ts | 0% | 0% | 0% | 0% |

\* The configuration module has no instrumented functions (0/0); its displayed 100% function coverage does not mean it was tested.

| Global threshold | Required | Actual | Status |
| --- | ---: | ---: | --- |
| Statements | 75% | 80.41% | Pass |
| Functions | 80% | 92.30% | Pass |

No minimum branch or line threshold is configured. Test pass rate and code coverage are distinct measurements.

### HTML report

After `npm test`, open `coverage/lcov-report/index.html` in a browser. On Windows PowerShell:

```powershell
Invoke-Item .\coverage\lcov-report\index.html
```

Click a directory or source file to inspect covered and uncovered code. Regenerate the report after modifying tests or production code.

## Limitations and follow-up work

- Missing CSV columns are tested, but otherwise valid JSON/XML orders with missing required business fields are not explicitly tested or rejected. Schema validation is separate from syntax validation.
- The CSV serialization-error callback remains uncovered; the direct application execution guard, real logger and configuration module also have uncovered code.
- Filesystem mocks isolate unit tests; they do not prove physical file writes or full end-to-end behavior. Reader execution on the supplied datasets was checked separately.
- Parallel Jest execution previously produced a worker termination warning. A serial diagnostic run reported no open handles; `--runInBand` avoids the observed warning, not necessarily its cause.
- A non-blocking ES module warning appears while loading the TypeScript Jest configuration.
- The last full audit reported 18 moderate development dependency vulnerabilities; the production-only audit reported zero. Avoid untrusted test inputs and revisit compatible dependency fixes.

## Final verification

```sh
npm test
npm run build
npm audit --omit=dev
```

These checks were successful in the reported local environment. Re-run them before submission or after any dependency or source changes.
