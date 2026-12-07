import { describe, expect, it } from 'vitest';
import { findSemicolonCommentProblems } from './find-semicolon-comment-problems.function.ts';

const LIBRARY_PATH: string = 'projects/antoniocorraliza/foundry-utils/date/src/functions/parse-date.function.ts';

describe('findSemicolonCommentProblems', () => {
  it('accepts semicolons in the code, inside backticks and on the @example line', () => {
    const text: string = [
      '/**',
      ' * Writes rows as a CSV file of type `text/csv;charset=utf-8`.',
      " * @example parseDate('2026-01-01'); parseDate(0);",
      ' */',
      'export function parseDate(): null {',
      '  return null;',
      '}',
      '',
    ].join('\n');
    expect(findSemicolonCommentProblems(LIBRARY_PATH, text)).toEqual([]);
    expect(findSemicolonCommentProblems('tools/probe/probe.ts', 'const value: number = 1; // npm 10 ignores `a;b`\n')).toEqual([]);
  });

  it('leaves alone the directives of the libraries, which are not JSDoc', () => {
    const text: string = '// eslint-disable-next-line no-console -- the warning is the output; nothing else\nconsole.warn(1);\n';
    expect(findSemicolonCommentProblems(LIBRARY_PATH, text)).toEqual([]);
  });

  it('rejects a semicolon in the JSDoc of a library and of a tool', () => {
    const text: string = ['/** Format of the text; `iso` by default. */', 'export const FORMAT: string = "iso";', ''].join('\n');
    const problem: string = 'semicolon in a comment or a JSDoc: write two sentences or join them with a comma';
    expect(findSemicolonCommentProblems(LIBRARY_PATH, text)).toEqual([`${LIBRARY_PATH}:1: ${problem}`]);
    expect(findSemicolonCommentProblems('tools/probe/constants/format.constant.ts', text)).toEqual([
      `tools/probe/constants/format.constant.ts:1: ${problem}`,
    ]);
  });

  it('rejects a semicolon in a comment of a tool, a workflow or a JSON file', () => {
    const problem: string = 'semicolon in a comment or a JSDoc: write two sentences or join them with a comma';
    expect(findSemicolonCommentProblems('tools/probe/probe.ts', '// npm 10 ignores allowScripts; npm 11 reads it\n')).toEqual([
      `tools/probe/probe.ts:1: ${problem}`,
    ]);
    expect(findSemicolonCommentProblems('.github/workflows/ci-fast.yml', 'jobs: # push only; pull requests reuse it\n')).toEqual([
      `.github/workflows/ci-fast.yml:1: ${problem}`,
    ]);
    expect(findSemicolonCommentProblems('tsconfig.spec.json', '/* no noEmit; Vitest compiles with it */\n{}\n')).toEqual([
      `tsconfig.spec.json:1: ${problem}`,
    ]);
  });
});
