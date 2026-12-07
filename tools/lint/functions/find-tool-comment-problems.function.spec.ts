import { describe, expect, it } from 'vitest';
import { findToolCommentProblems } from './find-tool-comment-problems.function.ts';

describe('findToolCommentProblems', () => {
  it('accepts one-line fragments, directives, section markers, pure annotations and JSDoc', () => {
    const text: string = [
      '// @ts-check',
      '// ng-packagr adds tslib to dependencies even when unused',
      'const value: number = 1; // npm 10 ignores allowScripts',
      '// eslint-disable-next-line no-restricted-syntax -- npm names this field in package.json.',
      'const options = /* @__PURE__ */ Object.freeze({ value });',
      '/** Options of the probe. */',
      'export class Probe {',
      '  // INJECTORS',
      '}',
      '',
    ].join('\n');
    expect(findToolCommentProblems('tools/probe/probe.ts', text)).toEqual([]);
  });

  it('rejects a comment that ends in a period, as an explaining sentence', () => {
    expect(findToolCommentProblems('tools/probe/probe.ts', 'const value: number = 1;\n// Node 22 ships npm 10.\n')).toEqual([
      'tools/probe/probe.ts:2: tool comment ends in a period: write a fragment that names the trap',
    ]);
  });

  it('rejects a comment on several lines once, at its first line', () => {
    const text: string = [
      '// npm 10 ignores allowScripts',
      '// and runs every install script',
      '/* a block',
      '   on two lines */',
      '',
    ].join('\n');
    expect(findToolCommentProblems('eslint.config.mjs', text)).toEqual([
      'eslint.config.mjs:1: tool comment on several lines: keep one line that names the trap',
      'eslint.config.mjs:3: tool comment on several lines: keep one line that names the trap',
    ]);
  });

  it('checks the comments of YAML files, on their own line and after a value, but not the versions of pinned actions', () => {
    const text: string = [
      '# Push only.',
      'jobs:',
      '  fast:',
      '    steps:',
      '      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1',
      "        run: echo '# not a comment' # the title stays out of the script.",
      '',
    ].join('\n');
    expect(findToolCommentProblems('.github/workflows/ci-fast.yml', text)).toEqual([
      '.github/workflows/ci-fast.yml:1: tool comment ends in a period: write a fragment that names the trap',
      '.github/workflows/ci-fast.yml:6: tool comment ends in a period: write a fragment that names the trap',
    ]);
  });

  it('checks a comment in capitals that is not a class section and a version-like comment that is a sentence', () => {
    const text: string = ['// TODO REMOVE AFTER THE RELEASE.', 'export class Probe {', '  // ACTIONS', '}', ''].join('\n');
    expect(findToolCommentProblems('tools/probe/probe.ts', text)).toEqual([
      'tools/probe/probe.ts:1: tool comment ends in a period: write a fragment that names the trap',
    ]);
    expect(findToolCommentProblems('.github/workflows/ci-fast.yml', '# v2 of the cache is broken.\n')).toEqual([
      '.github/workflows/ci-fast.yml:1: tool comment ends in a period: write a fragment that names the trap',
    ]);
  });

  it('finds a YAML comment after an apostrophe inside a word', () => {
    const text: string = ["name: Antonio's job # the title stays out of the script.", "run: echo 'it is # not a comment'", ''].join('\n');
    expect(findToolCommentProblems('.github/workflows/ci-fast.yml', text)).toEqual([
      '.github/workflows/ci-fast.yml:1: tool comment ends in a period: write a fragment that names the trap',
    ]);
  });

  it('checks the comments of CommonJS and ES module TypeScript files', () => {
    expect(findToolCommentProblems('tools/typescript-smoke/src/consumer.cts', '// A sentence.\n')).toEqual([
      'tools/typescript-smoke/src/consumer.cts:1: tool comment ends in a period: write a fragment that names the trap',
    ]);
  });

  it('checks the comments of JSON files with comments', () => {
    const text: string = '/* The Angular plugin of Vitest compiles with this file, so it must not set noEmit. */\n{}\n';
    expect(findToolCommentProblems('tsconfig.spec.json', text)).toEqual([
      'tsconfig.spec.json:1: tool comment ends in a period: write a fragment that names the trap',
    ]);
  });

  it('leaves alone the libraries, which only take JSDoc, and the READMEs', () => {
    expect(findToolCommentProblems('projects/antoniocorraliza/foundry-utils/src/probe.ts', '// A sentence.\n')).toEqual([]);
    expect(findToolCommentProblems('tools/size/README.md', '# Size of each entry.\n')).toEqual([]);
  });
});
