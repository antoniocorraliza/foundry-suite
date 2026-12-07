import { describe, expect, it } from 'vitest';
import { listFileComments } from './list-file-comments.function.ts';

describe('listFileComments', () => {
  it('lists the comments of a script with their line, their length and whether they start their line', () => {
    const text: string = ['/** Options. */', 'const value: number = 1; // after the code', '/* a block', '   on two lines */', ''].join(
      '\n',
    );
    expect(listFileComments('tools/probe/probe.ts', text)).toEqual([
      { text: '/** Options. */', line: 1, lineCount: 1, isOwnLine: true },
      { text: '// after the code', line: 2, lineCount: 1, isOwnLine: false },
      { text: '/* a block\n   on two lines */', line: 3, lineCount: 2, isOwnLine: true },
    ]);
  });

  it('lists the comments of a YAML file, but not a hash inside quotes', () => {
    const text: string = ['# on its own line', "run: echo '# not a comment' # after a value", ''].join('\n');
    expect(listFileComments('.github/workflows/ci-fast.yml', text)).toEqual([
      { text: '# on its own line', line: 1, lineCount: 1, isOwnLine: true },
      { text: '# after a value', line: 2, lineCount: 1, isOwnLine: false },
    ]);
  });
});
