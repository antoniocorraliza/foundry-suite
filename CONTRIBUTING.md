# Contributing

## Before opening a pull request

Use the Node version in `.nvmrc`, with npm 11.16 or later: older versions ignore `allowScripts` and run every install script.

```bash
npm ci
npm run lint             # ESLint, Prettier, text rules and type-check
npm test
npm run build
npm run check:packages
npm run size             # size of each entry: see tools/size/README.md
npm run test:contracts   # port types and validators compiled as an app: see tools/contracts/README.md
```

`npm run format` fixes the formatting. CI runs the same checks: see `tools/ci/README.md`.

## Style guide

It applies to the whole repository: libraries, `tools/`, `.github/`, configuration and READMEs. Each rule says what checks it: a tool inside `npm run lint` (fast CI level) or the pull request review.

### 1. Formatting

Prettier: 140 columns, single quotes, semicolons, trailing commas and a final newline. Lockfiles are not formatted. A decorator goes right above the class or member it decorates, without a blank line in between: Prettier removes it.

Checked by: `prettier --check`.

### 2. Comments only where the code cannot speak

Write a comment only if, without it, someone could change the code and break it: a quirk of a tool, a limit outside the code, a reason that cannot be read from it. Try a better name or a smaller function first. No comments that describe the code, give examples of its output, point to other files or give instructions for future work. One line, in English, next to the line it explains.

Test: delete it. If nobody could break anything for lack of it, leave it deleted.

This applies to `tools/` and the configuration, where a comment is a fragment that names the trap, on one line and without a final period, next to the line it protects:

```ts
// Yes
// ng-packagr adds tslib to dependencies even when nothing imports it

// No
// ng-packagr adds tslib to dependencies whenever the source manifest does not declare it.
// That is why this script removes it after each build.
// TestBed on Node (jsdom) without zone.js
// The rules are described in tools/packages/README.md
```

No semicolon in a JSDoc, anywhere, or in a comment of `tools/`, `.github/`, `contract-tests/` and the configuration: write two sentences, or join them with a comma. Code inside backticks and the `@example` line keep theirs, and so does the code itself.

```ts
// Yes
/** Format of the text, `'iso'` by default. */

// No
/** Format of the text; `'iso'` by default. */
```

In the libraries (`projects/`, spec files included) there are no comments other than JSDoc. The reason for a decision that the code does not show is protected by a test that fails if someone changes it, and it is explained in the pull request. Templates and style sheets have no comments either. Only these are allowed, because they are not explanations:

- the class section markers (`// ACTIONS`...);
- `/* @__PURE__ */`;
- `// eslint-disable-next-line` and `// @ts-expect-error`, only when they are needed, with the reason in the directive itself: `// eslint-disable-next-line no-console -- the warning is the output`, `// @ts-expect-error the second argument is missing on purpose`.

Checked by: in `tools/`, `.github/`, `contract-tests/` and the configuration of the root, `tools/lint/check-text.ts` rejects a comment on several lines and one that ends in a period, in TypeScript (also `.cts` and `.mts`), JavaScript, JSON and YAML (directives, the section markers of the table of rule 5, `/* @__PURE__ */`, JSDoc and the exact versions of pinned actions, `# v7.0.1`, do not count); whether it names a trap, the review. `tools/lint/check-text.ts` also rejects a semicolon outside backticks and the `@example` line, in any JSDoc and in those comments. In `projects/`, `tools/lint/check-text.ts` rejects any other comment, in TypeScript, templates and styles.

### 2b. JSDoc of the public API

The public API of the libraries is documented with JSDoc. It is documentation for the users of the package, not a comment, and it is required. It is as plain as the code:

- It starts with a verb in the third person and goes to the point: "Parses...", "Returns...", "Closes...". Never "This function...", "A utility that..." or "Helper to...".
- One sentence, two at most: what it does, and what it returns in the cases that are not obvious (`null`, empty, errors).
- No adjectives or sales words (robust, powerful, seamless, simple, easy, efficient...) and no phrases that say nothing ("for convenience", "as expected", "note that").
- Only what the types do not say: no `@param` or `@returns` that repeat the name or the type.
- `@throws` for each error the function can throw, also for invalid arguments. A function that never throws has none, and an `is...` or `has...` function never throws, with one exception (see "Exceptions"). An error that a callback of the application lets through (`customEquality`) takes no `@throws`: it comes from the application's code.
- `@example` only when the use is not obvious, on one line.
- In English, without process references.

```ts
// Yes
/**
 * Parses a day written as `YYYY-MM-DD`, or returns `null` when the text is not a valid day.
 * @throws {RangeError} When the time zone skips the whole day.
 */
export function parseCalendarDay(text: string): FoundryCalendarDay | null {}

// No
/**
 * This function is a simple and robust helper that parses a calendar day.
 * @param text The text.
 * @returns The calendar day.
 */
export function parseCalendarDay(text: string): FoundryCalendarDay | null {}
```

The JSDoc of the internal definitions (constants, types and interfaces) is a noun phrase, as the public types already are: "First year that the date functions read and write.", "Values of the `format` option.", not "Gives the...", "Holds the..." or "Lists the...". A computed type that works as a function of types may start with a verb ("Tells whether...", "Computes...").

The JSDoc of internal code says something that the name does not: the edge case, the unit or the reason. A sentence that only repeats the name ("Checks the cell count." on `checkCellCount`, "Milliseconds of a second." on `MILLISECONDS_PER_SECOND`) is rewritten, never removed: the JSDoc is still required.

```ts
// Yes
/** Milliseconds of a minute, which never has a leap second in `Date`. */
export const MILLISECONDS_PER_MINUTE: number = 60_000;

// No
/** Milliseconds of a minute. */
export const MILLISECONDS_PER_MINUTE: number = 60_000;
```

Checked by:

- ESLint `eslint-plugin-jsdoc`, in `projects/`:
  - JSDoc on everything exported: functions, classes, interfaces, types, constants, and the public methods and properties of exported classes (not `private` or `protected` members);
  - a function description that starts with a verb ending in "s", and not with "This", "A" or "Helper" (`match-description`);
  - no types in tags (`no-types`) and no tag that only repeats its name (`informative-docs`);
  - `@param` names that exist, and descriptions in `@param` and `@returns`;
  - `@throws` when the body throws (`require-throws`), and a one-line `@example`.
- `tools/lint/check-text.ts`: the sales words and the filler openings in any JSDoc line; a `@throws` on an `is...` or `has...` function or method that is not in `NEVER_THROWING_NAME_EXCEPTIONS`; and, in `constants/`, `interfaces/` and `types/` of `projects/`, a declaration JSDoc that opens with a template verb (`TEMPLATE_JSDOC_VERBS` in `tools/lint/constants/comment-patterns.constant.ts`: "Gives", "Holds", "Lists", "Names", "Sets"...); and, in the code of `projects/`, a declaration JSDoc whose first sentence has no word besides the words of the name, the verb of a function and the filler words of `JSDOC_FILLER_WORDS` (`tools/lint/constants/jsdoc-filler-words.constant.ts`).
- Review: the number of sentences, that nothing repeats the types, `@throws` for the errors of the functions it calls, whether an `@example` is needed, English, filler that the lists do not catch, and an internal JSDoc that repeats the name in other words or on a member.

### 3. No process references

No work blocks, decision numbers, review codes or paths to internal notes. Write the reason in words; the reference goes in the pull request.

```ts
// Yes
// V8 coverage only works in Chromium

// No
// V8 coverage only works in Chromium (PF-INF3, decision 32).
```

Tests describe behavior. Their titles carry no review codes, not even short ones like `R2` or `U17`: the mapping from a finding to its test lives outside the repository.

```ts
// Yes
it('returns the first instant of a day without midnight', () => {});

// No
it('U17: parseDate in Santiago', () => {});
```

Checked by: `tools/lint/check-text.ts`, on every line and on the titles of `describe`, `it` and `test` (read with the TypeScript parser). It looks for anything shaped like a code (capitals and digits joined by hyphens, or one to four capitals followed by one to three digits) and for decision numbers. Names that look like a code are listed as exceptions in `REVIEW_CODE_EXCEPTIONS` (`tools/lint/constants/review-codes.constant.ts`) (`UTF-8`, `ISO-8601`, `ES2022`, `V8`, `F2`...): add one there when a real name is rejected. It also rejects test titles that tell how the code was made instead of what the test checks: "as the design", "of the design", "the design fixes", "says" or "leaves", "loose reference", "old version" and "of this entry"; a title such as "applies the design tokens" passes (`PROCESS_TITLE_PHRASE` in `tools/lint/constants/test-title-phrases.constant.ts`).

### 4. Only characters you can type

No typographic arrows, ellipses, middle dots, multiplication signs, check marks, long dashes, curly quotes or emoji in code, comments, test names, job names or READMEs. Accented letters in proper names and the copyright sign are fine. Angular's `ɵ` prefix and the text literals of spec files are exceptions (see Exceptions).

The code of the libraries (`projects/`, spec files aside) only takes ASCII characters: anything else is written as an escape, `'\u2026'` and not `'…'`, `'\u00a0'` and not a pasted no-break space.

```yaml
# Yes
name: Unit - Node 24 - browsers
```

Checked by: `tools/lint/check-text.ts`; in the code of the libraries, any character that is not plain ASCII.

### 5. Class sections

Members are grouped under `//` markers, in this order, skipping the empty ones:

| Marker                   | Holds                                                                                                                                                                                     |
| :----------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `// INJECTORS`           | `inject()`                                                                                                                                                                                |
| `// EVENT BINDING`       | `output()`                                                                                                                                                                                |
| `// DATA BINDING`        | `input()` and `model()`                                                                                                                                                                   |
| `// LISTENERS`           | references that the class keeps to clean up later what it creates itself: observers, listeners and timers (not one created and cleaned up in the same method with `DestroyRef.onDestroy`) |
| `// CONTROL VARIABLES`   | fixed values and `signal()`                                                                                                                                                               |
| `// DERIVED STATE`       | `computed()`, `linkedSignal()`, `toSignal()`, `viewChild()`, `viewChildren()`, `contentChild()` and `contentChildren()`                                                                   |
| `// LIFECYCLE HOOKS`     | `effect()` and the Angular lifecycle hooks                                                                                                                                                |
| `// ACTIONS`             | methods that do something: load, save, open...                                                                                                                                            |
| `// HANDLERS`            | handlers of the template (`onSave`)                                                                                                                                                       |
| `// GETTERS & SETTERS`   | accessors                                                                                                                                                                                 |
| `// VALIDATIONS`         | checks of values                                                                                                                                                                          |
| `// AUXILIARY FUNCTIONS` | the rest of the internal methods                                                                                                                                                          |

No blank line between the members of a section; one blank line between sections. A service that only calls a server and returns the Observable, with no state of its own, has no markers. When a template uses signals of a service, the component exposes them under `// DERIVED STATE` and keeps the service `private`.

```ts
// Yes
// ACTIONS
remove(key: string): void {}
clear(): void {}
```

An Angular lifecycle hook (`ngOnInit`, `ngOnChanges`, `ngOnDestroy`...) runs no code of its own: it only calls methods of the class, and each method goes in the section that fits what it does. The constructor and `effect()` are outside this rule.

```ts
// LIFECYCLE HOOKS
ngOnInit(): void {
  this.loadItems();
}

// ACTIONS
private loadItems(): void {
  this.itemsSE
    .load()
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe((items) => this.items.set(items));
}
```

Never `/** ACTIONS */`: a `/** */` comment becomes the documentation of the next member in the published `.d.ts`.

Checked by: `tools/lint/check-text.ts` rejects `/** UPPERCASE */` and, in a class with markers, a marker that is not in the table, a marker out of order or repeated, and a member whose initializer or name belongs to another section (`inject()`, `output()`, `input()`, `model()`, `signal()`, the calls of `// DERIVED STATE`, `effect()` and the lifecycle hooks); ESLint `no-restricted-syntax` rejects any statement of a lifecycle hook that is not a `this.method()` call; ESLint `@angular-eslint/inject-at-top` keeps `inject()` above the other members in `projects/`. Review: the section of the other methods, `// LISTENERS`, blank lines, the services without markers and the signals of a service used by a template.

### 6. Explicit types

On variables, properties, parameters and return types. Every named function and method declares its return type, `void` included. Callbacks declare neither: the function that receives them already sets their types. Arrays are written `Array<T>` and `ReadonlyArray<T>`.

Typing every variable, also where TypeScript could infer it, is a deliberate choice: the type is read where the variable is declared, without an editor.

```ts
// Yes
function clear(): void {}
const names: Array<string> = rows.map((row) => row.name.trim());

// No
function clear() {}
const names = rows.map((row: Row): string => row.name.trim());
```

A closed list is written the other way round: the constant ends in `as const`, without a type, and its type is derived from it in `types/`, so the values are written once.

```ts
// constants/audit-severities.constant.ts
export const AUDIT_SEVERITIES = ['critical', 'high', 'moderate', 'low', 'info'] as const;

// types/audit-severity.type.ts
export type AuditSeverity = (typeof AUDIT_SEVERITIES)[number];
```

Object shapes are interfaces. `type` is only for unions and computed types (mapped, conditional, `typeof`, indexed access).

```ts
// Yes
export interface Point {
  readonly x: number;
}
export type Shape = Circle | Square;

// No
export type Point = { readonly x: number };
```

"No value" is `null`. `undefined` is only what the language or an API gives (an optional property, `array[0]`, `find()`): it is compared, or turned into `null` with `?? null`, but never written as a value or returned by our own functions. The public API of the libraries and the spec files are exceptions (see Exceptions).

```ts
// Yes
function findItem(id: string): Item | null {
  return items.find((item) => item.id === id) ?? null;
}

// No
function findItem(id: string): Item | undefined {
  return undefined;
}
```

More than two booleans in the parameters of internal code become an object with an interface; the public signatures of the libraries follow their design. Internal code reads the first item of an array with `.at(0) ?? null`, not `[0]`; the arrays that come from an app are still read by descriptor. Code written before these two rules is not swept: they apply to new code and to the files that a pull request touches.

```ts
// Yes
function createProbe(options: ProbeOptions): Probe {}
const first: Item | null = items.at(0) ?? null;

// No
function createProbe(isQuiet: boolean, hasColor: boolean, canRetry: boolean): Probe {}
```

Checked by: ESLint `no-restricted-syntax` rejects a third boolean parameter in `tools/` and in the internal code of the libraries, also with a default value, in a union (`boolean | null`), in a function type or as a constructor parameter property; `.at(0)`, the review. ESLint `@typescript-eslint/typedef`, `explicit-function-return-type`, `array-type`, `consistent-generic-constructors` and `consistent-type-definitions`; `no-restricted-syntax` rejects `undefined` written as a value (outside a comparison) and in the return type of a function, a method or a function type; in `constants/`, `no-restricted-syntax` accepts a constant without a type only when it ends in `as const`.

### 7. Names

Long and descriptive. No single letters and no abbreviations (`acc`, `err`, `idx`, `arr`, `obj`, `val`, `res`, `cb`, `fn`, `tmp`, `el`), not even in callbacks or loops. Injected services end in `SE`. Public API takes the `Foundry` prefix, except the pure functions of Utils.

```ts
// Yes
private readonly foundryHttpClientSE: FoundryHttpClient = inject(FoundryHttpClient);
names.reduce((total, name) => total + name.length, 0);

// No
names.reduce((acc, n) => acc + n.length, 0);
```

Booleans start with `is`, `has` or `can` (`IS_`, `HAS_` or `CAN_` in a constant), also boolean signals. Observables end in `Observable`, never in `$`.

```ts
// Yes
readonly isOpen: WritableSignal<boolean> = signal(false);
const hasError: boolean = errors.length > 0;
const itemsObservable: Observable<Array<Item>> = this.itemsSE.load();

// No
readonly open: WritableSignal<boolean> = signal(false);
const items$: Observable<Array<Item>> = this.itemsSE.load();
```

A Subject ends in `Subject` and is always private; it is exposed with `asObservable()` as `xObservable`.

```ts
// Yes
private readonly itemsSubject: BehaviorSubject<Array<Item>> = new BehaviorSubject<Array<Item>>([]);
readonly itemsObservable: Observable<Array<Item>> = this.itemsSubject.asObservable();

// No
readonly items: BehaviorSubject<Array<Item>> = new BehaviorSubject<Array<Item>>([]);
```

Every function and method starts with a verb, private ones and those of the spec files too: `getEntryFiles`, not `entryFiles`; `findTextProblems`, not `textProblems`. A function that returns a boolean starts with `is`, `has`, `can` or `are`.

```ts
// Yes
function getSizeDelta(probe: SizeFigures, base: SizeFigures): SizeFigures {}
function isWordStart(character: string): boolean {}

// No
function sizeDelta(probe: SizeFigures, base: SizeFigures): SizeFigures {}
function startsWord(character: string): boolean {}
```

The public names of the libraries and the names that an outside format fixes are exceptions (see Exceptions).

Checked by: ESLint `id-length` and `id-denylist`; `@typescript-eslint/naming-convention` on functions, class methods and interface methods, with the closed list of verbs `FUNCTION_VERBS` in `eslint.config.mjs` (a name that needs a new verb adds it there, in the same pull request); `no-restricted-syntax` on functions kept in a variable or a class property; `no-restricted-syntax` on the name of every variable, parameter and property declared as `boolean`, `boolean | null`, `Signal<boolean>`, `WritableSignal<boolean>`, `Observable<T>` or a Subject, and on any name that ends in `$`. A Subject property that is not private is rejected everywhere, also in the public API. Review: the `SE` suffix, that the first word is used as a verb, and the prefix of the functions that return a boolean. The keys of an object literal are not checked: whoever receives the object names them (plugin hooks, options).

### 8. Early returns

On one line without braces when it fits; braces when the body takes more than one line.

```ts
// Yes
if (!item) return null;
```

Checked by: ESLint `curly` (`multi-line`).

### 9. Error and console messages

`[who]: lowercase sentence without a final period`, in English. `who` is the package or the script.

```ts
// Yes
throw new Error('[strip-tslib]: unknown package folder "foundry-x"');
```

A `TypeError` says the type it got (`typeof`). The reader of enum options is the exception: it says the value when it is a text, because a closed list holds short texts, and the type otherwise, without running its `toString`. A `RangeError` says the value. A text that cannot be empty is "a text that is not empty".

```ts
throw new TypeError(`[foundry-utils]: the rows of toCsv must be an array, got ${typeof rows}`);
throw new RangeError(`[foundry-utils]: the weeks option must be an integer from 1 to 5228, got ${String(value)}`);
```

The problem lists of the tools are an exception (see Exceptions).

Checked by: ESLint `no-restricted-syntax`, on string literals and on the start of template literals. Review: the type or the value after `got`.

### 10. Imports

In groups, in this order: side-effect imports, Node built-ins, packages, `@antoniocorraliza`, `@foundry-test` (the test helpers of `tools/vitest/`, only in spec files), relative paths. Alphabetical inside each group. No blank lines between the groups.

```ts
// Yes
import { readFileSync } from 'node:fs';
import angular from '@analogjs/vite-plugin-angular';
import type { Plugin } from 'vitest/config';

// No
import { readFileSync } from 'node:fs';

import angular from '@analogjs/vite-plugin-angular';
```

Types are imported with `import type`: Node runs the tools without compiling them and fails on a type imported as a value.

Checked by: ESLint `simple-import-sort` and `@typescript-eslint/consistent-type-imports`.

### 11. READMEs

What it is (one line), status, install, usage, compatibility and license. No emoji, no list items that start in bold and no sales words ("seamless", "robust", "comprehensive", "powerful", "enterprise", "leverage"). Only the license badge until 2.0.0 is released.

Facts that share columns go in a short table, and what takes a sentence goes in notes under it, not in the cells. What has not been tested is said once, where a reader looks for it: an environment in the notes of its table, anything else in one list ("Not tested with Spring"). Each row or note says what is true of its own case, in its own words; rows written from one template ("Supported: yes") say nothing.

```markdown
| Environment | Supported      | Tested                     |
| :---------- | :------------- | :------------------------- |
| Node        | 22.12 or later | Latest Node 22 and Node 24 |
| Modules     | ES modules     | `import` only              |

Notes:

- Node: earlier releases of Node 22 are not tested.
- Modules: `require()` from a CommonJS file is not tested.
```

Checked by: `tools/lint/check-text.ts` for the words, emoji and bold list items; the rest, review.

### 12. Function signatures on one line

Name, parameters and return type of a function or method go on one line. When they do not fit in 140 columns, the parameters become a named type.

```ts
// Yes
export interface BrowserProjectOptions extends ProjectOptions {
  readonly isAngular: boolean;
  readonly timeZones?: ReadonlyArray<string>;
}

export function createBrowserProjects(options: BrowserProjectOptions): Array<TestProjectInlineConfiguration> {}

// No
export function createBrowserProjects(
  options: ProjectOptions & { readonly isAngular: boolean; readonly timeZones?: ReadonlyArray<string> },
): Array<TestProjectInlineConfiguration> {}
```

The public API of the libraries is an exception (see Exceptions); private and protected members are internal code and keep the rule.

Overloads take one blank line between each signature and before the implementation, with or without JSDoc.

```ts
export function readValue(value: string): string;

export function readValue(value: number): number;

export function readValue(value: unknown): unknown {}
```

Checked by: Prettier joins a signature that fits; `tools/lint/check-text.ts` rejects one split over several lines, and overloads without a blank line between them.

### 13. Folder structure: definitions apart from the code

Each piece of a library (an entry point) and each folder of `tools/` splits its files by kind into folders. Interfaces, types, constants and Angular tokens are not declared next to the logic: they live in their own files and the code imports them. Tests sit next to the file they test, with `.spec` before the extension.

When two public functions share a contract, the tests of that contract go in the spec of the internal function they both use, not repeated in each public spec. Each public function keeps its own cases and one short test that it follows the shared contract. For example, `convert-keys.function.spec.ts` tests the key conversion that `toCamelCaseKeys` and `toSnakeCaseKeys` share.

| Folder          | Holds                                                  | Suffix                                                |
| :-------------- | :----------------------------------------------------- | :---------------------------------------------------- |
| `interfaces/`   | interfaces                                             | `.interface.ts`                                       |
| `types/`        | types (`type`)                                         | `.type.ts`                                            |
| `constants/`    | constants and enums                                    | `.constant.ts`, `.enum.ts`                            |
| `tokens/`       | `InjectionToken` and `HttpContextToken`                | `.token.ts`                                           |
| `services/`     | services                                               | `.service.ts`                                         |
| `interceptors/` | functional interceptors                                | `.interceptor.ts`                                     |
| `guards/`       | functional guards                                      | `.guard.ts`                                           |
| `resolvers/`    | functional resolvers                                   | `.resolver.ts`                                        |
| `providers/`    | `provideFoundry...` functions                          | `.provider.ts`                                        |
| `functions/`    | one public function per file, with its private helpers | `.function.ts`                                        |
| `components/`   | one folder per component                               | `.component.ts`, `.component.html`, `.component.scss` |
| `directives/`   | directives                                             | `.directive.ts`                                       |
| `errors/`       | error classes, one per file                            | `.error.ts`                                           |
| `pipes/`        | pipes                                                  | `.pipe.ts`                                            |

A piece only has the folders it needs. For example, a piece of a library:

```
projects/antoniocorraliza/foundry-core/storage/
  ng-package.json
  src/public-api.ts
  src/functions/define-foundry-storage-key.function.ts
  src/functions/define-foundry-storage-key.function.spec.ts
  src/interfaces/foundry-storage-backend.interface.ts
  src/interfaces/foundry-storage-key.interface.ts
  src/types/foundry-storage-area.type.ts
  src/providers/provide-foundry-storage.provider.ts
  src/services/foundry-storage.service.ts
  src/services/foundry-storage.service.spec.ts
  src/tokens/foundry-storage-options.token.ts
```

Each file is named after the one name it exports, in kebab-case, without the `ɵ` prefix and without the suffix of its folder (`Error`, `Component`, `Directive`, `Service`, `Pipe`, `Guard`, `Interceptor`, `Resolver`): `defineFoundryStorageKey` lives in `define-foundry-storage-key.function.ts`, `provideFoundryStorage` in `provide-foundry-storage.provider.ts`, `FoundryKeyCollisionError` in `foundry-key-collision.error.ts` and `COLLISION_MODES` in `collision-modes.constant.ts`. A file exports one name; the overloads of a function count as one. An internal name with `ɵ` does not take the `Foundry` prefix (`ɵgetValueKind`, not `ɵFoundryGetValueKind`).

`constants/` is the exception: constants of one topic can share a file named after the topic (`commit-rules.constant.ts` holds `COMMIT_TYPES`, `COMMIT_SCOPES` and `COMMIT_TITLE`). A large constant, or one with a meaning of its own (a closed list with its type, a table of budgets), keeps its own file named after it. A file of `constants/` exports only constants. Functions, types, interfaces and errors stay one per file.

A piece with an error class keeps it in `errors/`, like the HTTP client of Core: `src/errors/foundry-api.error.ts`.

The types that the ports of Core share with UI are the exception: they live in a `contract/` folder of Core and of each entry of UI that implements a port, with the folders of this rule inside (see Exceptions).

An error class always assigns its `name` as a literal, because that value is what survives minification, and declares it with the literal type. A class with subclasses and the JSDoc of that `name` are exceptions (see Exceptions).

```ts
// errors/foundry-csv-parse.error.ts
export class FoundryCsvParseError extends FoundryUtilsError {
  override readonly name: 'FoundryCsvParseError' = 'FoundryCsvParseError';
}
```

In `tools/`, the scripts that Node runs stay at the root of their folder, with a `main()` function; their definitions go in `constants/`, `interfaces/` and `types/`, and their functions in `functions/`, one per file:

```
tools/vitest/
  constants/angular-optimized-dependencies.constant.ts
  constants/test-browsers.constant.ts
  constants/test-paths.constant.ts
  functions/create-browser-projects.function.ts
  functions/create-typescript-node-projects.function.ts
  functions/read-test-environment.function.ts
  interfaces/angular-node-project-options.interface.ts
  interfaces/browser-project-options.interface.ts
  interfaces/project-options.interface.ts
  interfaces/test-environment.interface.ts
  interfaces/typescript-node-project-options.interface.ts
  types/change-detection.type.ts
  types/test-browser.type.ts
```

More rules of the structure:

- No values computed when a module loads: what depends on the environment or a file is read once, in `main()` or in the function that the tool calls first (`readTestEnvironment()`), and passed on as a parameter.
- Functional interceptors, guards and resolvers are constants with the type that Angular expects (see Exceptions).
- Every object type written inline (`{ ... }`) becomes a named interface: in signatures, in annotations and inside other interfaces (`readonly repository?: PackageRepository`, not `{ readonly url?: string }`). Common generics (`Record`, `Partial`, `Readonly`, `ReadonlyArray`...) are fine.
- The public API of the libraries and the spec files are exceptions (see Exceptions).

```ts
// Yes: interfaces/project-options.interface.ts
export interface ProjectOptions {
  readonly name: string;
}

// No: an interface declared in projects.ts, next to the functions that use it
```

Checked by: ESLint `no-restricted-syntax`, with different rules for code files and for `interfaces/`, `types/`, `constants/`, `tokens/` and `errors/` (only classes that extend an error, one per file with `max-classes-per-file`; an error class anywhere else is rejected), and an error on any inline object type; `tools/lint/check-text.ts` checks that each file has the suffix of its folder, that it exports one name (in `constants/`, only constants), that its name is that name in kebab-case (outside `constants/`), and that an internal name with `ɵ` does not take `Foundry`. Review: that the constants of a shared file are of one topic.

### 14. Commits and pull requests

Conventional Commits in English. Title of 72 characters at most, lowercase and without a final period. A body of 2 to 4 lines only when the reason is not obvious. Scopes: `workspace`, `packages`, `ci`, `utils`, `core`, `ui`, `deps`, or none. No `Co-Authored-By` or other attribution lines. The pull request title follows the same rule, because it becomes the squash commit.

```text
Yes: chore(ci): pin npm 11.21.3 in every job
No:  Update CI workflows to improve reliability
```

Checked by: `tools/ci/check-commits.ts`, on the commits of the branch (fast level) and on the pull request title (`pr-title.yml`).

### 15. Functions, loops and private members

Top-level functions are declared with `function`, not kept in constants; functional interceptors, guards and resolvers are an exception (see Exceptions). Functions inside other functions can be arrows.

```ts
// Yes
export function loadItems(): Array<Item> {}

// No
export const loadItems = (): Array<Item> => [];
```

Lists are walked with array methods (`forEach`, `map`, `filter`, `reduce`...). A `for...of` loop only when an array method does not fit: to `await` inside it or to stop early (`break`, `return`). A `for` loop with an index is an exception (see Exceptions).

```ts
// Yes
items.forEach((item) => console.log(item));
for (const file of files) await upload(file);

// No
for (const item of items) console.log(item);
```

In a file with an exported function, the private functions go before it: the file reads from the details to the function it exports.

```ts
function splitAlphabet(text: string): Array<string> {}

export function createRandomCode(length: number, options?: { readonly alphabet?: string }): string {}
```

Nothing is written just in case: inside the code, what the code produces is trusted as it is. In a library, everything that comes in through the public API is outside the control of the code, and the defenses and their tests go there; what the public API offers is fixed by its design.

Private members use the TypeScript `private` modifier, not `#`.

```ts
// Yes
private readonly items: Array<Item> = [];

// No
readonly #items: Array<Item> = [];
```

Checked by: ESLint `no-restricted-syntax` (top-level constants whose value is a function; `for...of` and `for...in` loops without `await`, `break` or `return` inside; any `#` name). A `return` or `break` inside a nested callback also lets a loop through: review. Nothing written just in case: review. `tools/lint/check-text.ts` reports a private top-level function after the exported one, in every TypeScript file that is not a spec.

### 16. Angular

These rules are for the Angular code of the libraries (`projects/`). The public API, the spec files and the size probes of `tools/size/app/` are exceptions (see Exceptions).

Classes:

- Dependencies come from `inject()` in properties, under `// INJECTORS`; never from constructor parameters.
- What only the template uses is `protected`.
- Each file ends in its kind: `.component.ts`, `.directive.ts`, `.service.ts`, `.pipe.ts` (rule 13).
- Inputs and outputs are declared with `input()`, `model()` and `output()`, never with decorators or `outputFromObservable()`.
- An output is named after what happened (`selectionChange`, `closed`), without `on`.
- An event handler of the template starts with `on` (`onSave`) and goes in `// HANDLERS`.
- Events, classes and attributes of the host element go in the `host` property of the decorator. Angular keeps `@HostListener` and `@HostBinding` only for backwards compatibility. Listeners that must not run change detection are an exception (see Exceptions).

```ts
// Yes
@Component({
  selector: 'foundry-panel',
  templateUrl: './foundry-panel.component.html',
  styleUrl: './foundry-panel.component.scss',
  host: { '[class.isOpen]': 'isOpen()', '(keydown.escape)': 'onEscape()' },
})
export class FoundryPanelComponent {
  // INJECTORS
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  // EVENT BINDING
  readonly closed: OutputEmitterRef<void> = output();

  // CONTROL VARIABLES
  protected readonly isOpen: WritableSignal<boolean> = signal(false);

  // HANDLERS
  protected onEscape(): void {
    this.closed.emit();
  }
}

// No
@Component({ selector: 'foundry-panel', template: '<ng-content />' })
export class FoundryPanelComponent {
  constructor(private readonly destroyRef: DestroyRef) {}
  @Output() onClose: EventEmitter<void> = new EventEmitter();
  @HostBinding('class.isOpen') isOpen: boolean = false;
  @HostListener('keydown.escape') escape(): void {}
}
```

Data and subscriptions:

- To have the data of an Observable as a signal, `toSignal()`, in components and in services. It cleans up by itself.
- To do something with an Observable (save, delete, send, react), `subscribe()` inside a named method, with `takeUntilDestroyed(this.destroyRef)` when the Observable does not complete by itself.
- A service does not call `subscribe()`: it returns the Observable, or exposes its state with `toSignal()`. The session of Core is an exception (see Exceptions).
- No `async` pipe in the templates.
- What is not an Observable (a DOM listener, a timer) is cleaned up with `this.destroyRef.onDestroy(...)`.
- A `computed()` with a real calculation (operations, branches or formatting) calls a pure function of `functions/` that receives the values, not the signals; one that only combines signals in one expression stays in the `computed()`.
- The errors of an Observable are handled with `catchError` inside `pipe()`, not with an error callback in `subscribe()`.

```ts
// Yes
// DERIVED STATE
protected readonly items: Signal<Array<Item>> = toSignal(this.itemsSE.load(), { initialValue: [] });

// HANDLERS
protected onSave(item: Item): void {
  this.itemsSE
    .save(item)
    .pipe(catchError(() => of(null)))
    .subscribe((saved) => this.lastSaved.set(saved));
}

// No
this.itemsSE.changes().pipe(takeUntil(this.destroyed)).subscribe({ next: (items) => this.items.set(items), error: () => this.items.set([]) });
```

Templates and styles:

- The template and the styles live in their own files (`templateUrl`, `styleUrl`), never inline.
- Only the built-in control flow: `@if`, `@for`, `@switch`. Never `*ngIf` or `*ngFor`.
- Short expressions are fine in the template (`count.set(count() + 1)`).
- Dynamic classes and styles are bound with `[class.name]` and `[style.property]`, or with the object form (`[class]="{ isOpen: isOpen() }"`). Never `ngClass` or `ngStyle`.
- CSS classes: the class of the element plus state classes, all in camelCase (`.option.isSelected`). The public classes of the global style sheets of UI are an exception (see Exceptions).
- Inside a component, an element with a class that groups others takes the suffix `Wrapper` (`optionsWrapper`), except for typography and state classes. The class of the host is the name of the component, without `Wrapper`, unless the design fixes a public class.
- A layout adjustment of one component can stay in its style sheet; what an app may want to customize (color, spacing, radius, typography) always goes in a `--foundry-...` token.

```html
<!-- Yes -->
<li class="option" [class.isSelected]="isSelected(item)" (click)="onSelect(item)">{{ item.label }}</li>

<!-- No -->
<li class="option" [ngClass]="{ 'option--selected': isSelected(item) }" *ngIf="items$ | async">{{ item.label }}</li>
```

Checked by: ESLint in `projects/`: `@angular-eslint/prefer-inject`, `no-output-on-prefix`, `prefer-host-metadata-property`, `component-max-inline-declarations` (no inline template or styles), `consistent-component-styles` (`styleUrl`), `inject-at-top`, `template/prefer-control-flow`, `template/no-multi-token-class-key` (one class name per key of `[class]="{ ... }"`), and `no-restricted-syntax` (`@Input()`, `@Output()` and `outputFromObservable()`; a `computed()` whose callback has a block body; `subscribe()` in a `.service.ts`; `takeUntil()` and `takeUntilDestroyed()` without the `DestroyRef`; an error callback in `subscribe()`). `tools/lint/check-text.ts`: a class with `@Component`, `@Directive`, `@Injectable` or `@Pipe` in a file without its suffix (in the whole repository); `ngClass`, `ngStyle` and the `async` pipe in the templates of `projects/`; CSS classes that are not camelCase in templates (`class="..."` and `[class.name]`) and in the style sheets of the components. Review: the `// INJECTORS` and `// HANDLERS` sections, `protected` for what only the template uses, the `on` prefix of the handlers, the subscription inside a named method, `takeUntilDestroyed` when the Observable does not complete, `DestroyRef.onDestroy` for what is not an Observable, the element class plus state classes, the `Wrapper` suffix, the class of the host, tokens for what an app may customize, and a one-line `computed()` that still calculates.

### 17. Options of the library functions

The options of a library function are read with the readers of the root, which check the value and throw with one message format: `ɵparseEnumOption` (a value of a closed list), `ɵparseBooleanOption`, `ɵparseIntegerOption` and `ɵparseTextOption`. An `is...` or `has...` function, which never throws, reads them with `ɵreadEnumOption`, `ɵreadBooleanOption` and `ɵreadIntegerOption`, which take a wrong value as a missing option. Never by hand, with `options?.['weeks']` and a cast. An option of another kind keeps its own reader (see Exceptions). All the readers take `null` as a missing option; with `fallback: null`, a missing option gives `null`. All of them read only own data properties and never run a getter: an inherited value or a getter counts as a missing option, so a polluted `Object.prototype` cannot change one.

```ts
// Yes
const weeks: number = ɵparseIntegerOption({ options, name: 'weeks', minimum: 1, maximum: MAX_CALENDAR_WEEKS, fallback: 1 });
const version: number | null = ɵreadIntegerOption({ options, name: 'version', minimum: 1, maximum: 8, fallback: null });

// No
const weeks: number = (options?.['weeks'] as number | undefined) ?? 1;
```

Checked by: ESLint `no-restricted-syntax` in `projects/` (not in spec files): reading a property of `options`, also through a cast, destructuring `options`, and reading an option with `ɵgetOwnDataValue(options, ...)`.

### 18. Test helpers and references

A test helper that appears in more than one spec file goes to a shared file: to `tools/vitest/functions/`, imported with `@foundry-test`, when specs of more than one entry or tool use it; to `functions/` of its tool when only one tool of `tools/` uses it (`tools/packages/functions/create-tarball.function.ts`). Each shared helper has its own test. Before writing a helper, look for it there first.

The test of a reference that the specs compare with (`findInstantsWithWallClock`, `listClockChangeDays`), or of a helper that depends on the time zone, runs where it does something, not only in UTC: a reference that finds nothing lets the walks that use it pass without checking anything. The spec that walks the clock change days also checks, in the time zones that change the clock, that the list is not empty.

```ts
// Yes
it.runIf(timeZone !== 'UTC')('finds clock change days to walk in a time zone that moves its clock', () => {
  expect(listClockChangeDays(2020, 2030)).not.toEqual([]);
});
```

Checked by: `tools/lint/check-text.ts` reports a top-level function or type (`type`, such as `LooseFunction`) declared in more than one spec file; the interfaces of test data are left alone, like the data. Review: where a shared helper goes, copies of a helper under another name, and the time zones where a reference is tested.

### 19. Test tables and the errors of the readers

`it.each`, `test.each` and `describe.each` take a table of several real cases; a table of one case is a plain test. The tables of a `public-api.spec.ts` are the exception: they list the exports of the entry, however many there are.

The errors of a reader of the root (`ɵcheckOptions`, the `ɵparse...Option` readers and `ɵparseLanguageTag`) are tested once, with their table of wrong values, in the spec of the reader. The spec of each function that uses it keeps one short test per option, which compares the error of the function with the error of the reader, and its title names the reader. When an internal function wraps the reader (`parseWeekdayOption`), the test compares with that function.

```ts
// Yes
it('rejects an unknown arrays value as parseEnumOption does', () => {
  expect(catchError(() => getObjectDifferences({}, {}, { arrays: 'deep' } as never), TypeError).message).toBe(
    catchError(() => ɵparseEnumOption({ options: { arrays: 'deep' }, name: 'arrays', allowedValues: ARRAY_MODES }), TypeError).message,
  );
});

// No: the table of the reader, repeated in each function that uses it
it.each<unknown>([5, 'x', true, null, []])('throws a TypeError for the options %j, which are not an object', (options) => {
  expect(catchThrown(() => toCsv([{ a: 1 }], options as never))).toBeInstanceOf(TypeError);
});
```

Checked by: `tools/lint/check-text.ts` reports an `it.each`, `test.each` or `describe.each` outside a `public-api.spec.ts` whose table, written in the call or in a constant of the same file, has fewer than two cases. Review: that the errors of a reader are not tested again outside its spec, and that the short test compares with the reader.

## How each piece is written

These conventions are in the code of every entry. A new entry follows them.

### The `public-api.spec.ts` of an entry

The same shape in every entry: the exact list of exports; `SAMPLE_CALLS`, one call `[name, arguments]` for each function; "has a sample call for each export", compared with `listFunctionNames(entry)`; and "returns no promise from %s", with `isPromiseLike` and the function called as a `LooseFunction`. A function that returns a promise goes in `PROMISE_CALLS`, with "returns a promise from %s". The helpers and the type come from `@foundry-test`.

```ts
it.each(SAMPLE_CALLS)('returns no promise from %s', (name, values) => {
  expect(isPromiseLike((entry[name] as LooseFunction)(...values))).toBe(false);
});
```

### The short test of a shared contract

When public functions share an internal function (rule 13), the spec of each public function has one test that compares it with the internal function over a list of inputs. Its title says the behavior, not that the reader is shared.

```ts
it('accepts and rejects URLs as readUrl reads them', () => {
  urls.forEach((url) => expect(isUrl(url)).toBe(readUrl(url, settings) !== null));
});
```

### Limits in messages

A limit that has a constant is written in the message through the constant. The JSDoc can keep the number written.

```ts
throw new RangeError(
  `[foundry-utils]: the length of createRandomCode must be an integer from 1 to ${MAX_RANDOM_CODE_LENGTH}, got ${String(length)}`,
);
```

### Closed lists

The internal code uses the type derived from the constant (rule 6), never the union written again.

```ts
// constants/phone-countries.constant.ts
export const PHONE_COUNTRIES = ['ES'] as const;
// types/phone-country.type.ts
export type PhoneCountry = (typeof PHONE_COUNTRIES)[number];
```

### Checking an error in a test

`catchError` of `@foundry-test` runs the action, checks the class of what it throws and returns the error with its type; `catchRejectedError` does the same with a promise that rejects. A spec does not write its own helper for this. When the test only checks the class, `expect(catchThrown(...)).toBeInstanceOf(TypeError)` is enough.

```ts
const error: FoundryCsvParseError = catchError(() => parseCsv('a,"b'), FoundryCsvParseError);
expect(error.reason).toBe('unclosedQuote');
```

Checked by: `tools/lint/check-text.ts` (a type or a helper repeated in specs, rule 18). Review: the rest.

## Exceptions

Every rule above applies everywhere except in these cases. Each one says why, and what checks it.

### The public API of the libraries

What a library exports is written as its approved design fixes it: names (`disabled`, `required`, `events`, `outcome`), inline object types in signatures, typed constants instead of `as const` lists, signatures split by Prettier when they do not fit, and `undefined` where the design uses it. The public classes of the global style sheets of UI (`styles/`, such as `foundry-visually-hidden`) are public API too. Why: changing them would change the published `.d.ts` or CSS that the designs have frozen.

```ts
export function parseDate(text: unknown, options?: { readonly format?: FoundryDateFormat }): Date | null {}
readonly disabled: InputSignal<boolean> = input(false);
```

Checked by: ESLint and `tools/lint/check-text.ts` skip the exported declarations of `projects/`, but still check their function bodies and their private and protected members. Something exported only for another internal file, or exported with a separate `export { x }`, is seen as public: review.

### The port types of Core and their copies in UI

The types that the ports of Core use (`FoundryUserNotification`, `FoundryDialogOpenOptions`, `FoundryDialogHandle`...) live in `foundry-core/src/contract/`, and each entry of UI that implements a port keeps a copy of them in its own `src/contract/` (`notification/`, `dialog/`), at the same paths and byte for byte. The ports themselves, `FoundryUserNotifier` and `FoundryDialogPresenter`, stay in `foundry-core/src/interfaces/` and are not copied. Inside `contract/`, files follow rule 13; the folder marks what is copied, so the files of UI under it are never edited by hand. `FoundryDialogDataOption` and `FoundryDialogReferenceCheck` are exported only from their own file, yet they are public API written as the design fixes them, inline object types included, because they appear in the published `.d.ts`. Why: UI does not import Core, and TypeScript only treats two conditional types from different packages as the same when the text after each `extends` is identical.

```
projects/antoniocorraliza/foundry-core/src/contract/types/foundry-dialog-data-of.type.ts
projects/antoniocorraliza/foundry-ui/dialog/src/contract/types/foundry-dialog-data-of.type.ts   (copy)
```

Checked by: `npm run contracts:check`, inside `npm run lint`, compares each copy with its Core file and rejects an import of anything but `@angular/core`, `rxjs` or another port type of the same entry; `npm run contracts:update` rewrites the copies. ESLint lets a port type leave `_Read` unused (`infer _Read, infer Value` reads an input), only in `projects/**/src/contract/**`. `npm run test:contracts` compiles them as an app would. How to add or change a port type: `tools/contracts/README.md`.

### Options with their own reader

Six options are not an enum, a boolean, an integer or a text, and keep their own reader: `customEquality`, the only option that is a function, `signal` of `sleep`, an `AbortSignal`, and four lists: `fields` of `hasEmptyValue` (texts), `protocols` of `isUrl` and `normalizeUrl`, `accept` of `isDniOrNie`, and `columns` of `toCsv` and `createCsvBlob` (objects with functions). Why: their readers differ by contract. `isDeepEqual`, `hasEmptyValue`, `isUrl` and `isDniOrNie` never throw, so their readers ignore a wrong value; `getObjectDifferences` throws `TypeError` when `customEquality` is not a function, `normalizeUrl` when `protocols` is not a list of texts, `toCsv` when a column has no text header or its value is neither a key nor a function, and `sleep` rejects with `TypeError` when `signal` is not an `AbortSignal`. The six are read with `ɵgetOwnDataValue`: only own data properties, without running a getter, as the readers of the root.

```ts
const customEquality: unknown = ɵgetOwnDataValue(options, 'customEquality');
```

Checked by: ESLint skips these six property names when it looks for options read by hand, with `options?.[...]` or with `ɵgetOwnDataValue(options, ...)`; any other option read in the same files is still checked.

### Loops with an index

A `for` loop with an index is used only to walk two arrays in parallel. Why: with an array method, the index of the second array is read from the callback of the first, or a list of indices is built only to walk it.

```ts
for (let index: number = 0; index < first.length; index++) if (!compare(first[index], second[index])) return false;
```

Checked by: ESLint accepts any `for` loop with an index; the review checks that it walks two arrays in parallel.

### Functional interceptors, guards and resolvers

They stay as a constant with the type that Angular expects, not as a `function`. Why: the type checks the signature, and the `.d.ts` stays as the design writes it.

```ts
export const foundrySessionInterceptor: HttpInterceptorFn = (request, next) => next(request);
```

Checked by: ESLint accepts a top-level constant whose value is a function only when its type ends in `Fn`.

### Listeners that must not run change detection

When a design requires that an event runs no change detection (the tooltip of UI), the listener is added with `addEventListener` outside Angular's zone instead of in `host`, and removed with `DestroyRef.onDestroy`. Why: a `host` listener runs change detection on every event.

```ts
this.ngZone.runOutsideAngular(() => this.host.addEventListener('pointerenter', this.show));
this.destroyRef.onDestroy(() => this.host.removeEventListener('pointerenter', this.show));
```

Checked by: review.

### The session of Core

The session service keeps the subscription of the shared refresh alive on purpose (`shareReplay` with `refCount: false`), so it calls `subscribe()` in a service. Why: if the refresh were cancelled when every request stops waiting, the server would have rotated the token and the browser would keep a spent one.

```ts
// eslint-disable-next-line no-restricted-syntax -- the refresh must finish even when no request waits for it
this.refreshObservable.subscribe();
```

Checked by: ESLint rejects `subscribe()` in a `.service.ts` unless an `eslint-disable-next-line` gives the reason; the review checks that it is this case.

### Angular's private prefix

`ɵ` is allowed at the start of a name (exported but private, the Angular convention), and nowhere else.

```ts
export function ɵforEachOwnKey(): void {}
```

Checked by: `tools/lint/check-text.ts`.

### Spec files

Spec files are test code, read next to what they test:

- their text literals are test data and take any character (`'Nuñez'`, `'🍎🍌🍒'`, `'١٢٣'`, `'日本語'`); test titles and the rest of the code do not;
- their data, fixture components and inline templates stay in the spec, outside the folder structure;
- they use `undefined`, because they compare what the code returns;
- the Angular rules do not apply to their fixtures.

```ts
@Component({ selector: 'foundry-host', template: '<foundry-panel />' })
class HostComponent {}
```

Checked by: ESLint and `tools/lint/check-text.ts` skip these rules in `*.spec.ts` and `.d.ts` files.

### Error classes

An error class with subclasses declares its `name` as `string`, because a literal type would stop the subclasses from declaring their own; its value is still the literal. The `name` of the classes in `errors/` takes no JSDoc: its literal already says everything.

```ts
// errors/foundry-utils.error.ts: it has subclasses
export class FoundryUtilsError extends Error {
  override readonly name: string = 'FoundryUtilsError';
}
```

Checked by: ESLint (`prefer-as-const` off and `jsdoc/require-jsdoc` skips `override readonly name`, only in `errors/`).

### An `is...` function that throws

`isSameDay` throws `RangeError` with an invalid date or a year outside 1-9999, and its JSDoc has a `@throws`. Why: it is not a guard for unvalidated data like the other `is...` functions; it compares two dates, as `compareDays` does, and a wrong answer for an invalid date would hide the bug.

```ts
/**
 * Tells whether two dates fall on the same local day.
 * @throws {RangeError} When a date is invalid or outside 1-9999.
 */
export function isSameDay(first: Date, second: Date): boolean {}
```

Checked by: the list `NEVER_THROWING_NAME_EXCEPTIONS` in `tools/lint/constants/never-throwing-names.constant.ts`, which `check-text` reads.

### Function names that do not start with a verb

Three kinds of function keep a name that does not start with a verb: `main()` of the scripts of `tools/`, the names of the approved designs (`deepClone`, `localDateTimeToDate`, `sha256`, `sha512`, `startOfDay` and `endOfDay`, where `start` and `end` are nouns, and the option `customEquality` of `isDeepEqual`), and the lifecycle hooks of Angular (`ngOnInit`...). Why: `main()` is the entry point of every script, the designs have frozen the public names, and Angular fixes the names of its hooks.

```ts
export function deepClone<T>(value: T): T {}
```

Checked by: the exception list `FUNCTION_NAME_EXCEPTIONS` in `eslint.config.mjs`. A public name of a later design that does not start with a verb is added there in the pull request that adds the name.

### Imports of the spec helpers

The helpers of `tools/vitest/` import values without `.ts`: the specs of `projects/` compile them with `tsconfig.spec.json`, which does not allow the extension. Type imports keep it, as in the rest of `tools/`.

```ts
// tools/vitest/functions/list-clock-change-days.function.ts
import { listDaysOfYears } from './list-days-of-years.function';
```

Checked by: `npm run typecheck` fails (TS5097) when a helper that a spec of `projects/` imports has a value import ending in `.ts`.

### Problem lists of the tools

The reports of the scripts of `tools/` list one problem per line without `[who]: ...`: `path:line: rule: text` when the problem has a place in a file, or the indented lines under `ok` and `FAIL` of `check-packages` and `size`. The summary at the end and the other status messages keep `[who]: ...`. Why: editors and CI logs turn `path:line:` into a link to the line, and a prefix on every line of a report would only repeat the script.

```text
tools/size/README.md:12: sales word: Robust measurements of each entry.
[check-text]: 1 problem(s), see CONTRIBUTING.md
```

Checked by: review. ESLint only sees messages written as text, and each problem line is built by the function that finds it.

### Names fixed by an outside format

A field whose name comes from a format we do not own keeps it, with an `eslint-disable-next-line` that says so.

```ts
// eslint-disable-next-line no-restricted-syntax -- npm names this field in package.json
readonly optional?: boolean;
```

Checked by: the directive and its reason; the review checks the format.

### The size probes

The components in `tools/size/app/` stand for an application that uses `NgClass` and subscribes in the component, and the Angular rules do not check them. Why: the designs fix how the size of an entry is measured, against an application that already uses the router, `HttpClient`, `@for`, `ngClass` and RxJS (with reactive forms for the form entries); a probe written with our rules would no longer be that application. Their files, class sections and template in its own file still follow rules 5 and 13.

Checked by: the Angular rules of ESLint only cover `projects/`; `tools/lint/check-text.ts` checks their class sections.
