import ts from 'typescript';
import type { FileComment } from '../interfaces/file-comment.interface.ts';

function findYamlCommentStart(line: string): number {
  let quote: string | null = null;
  for (const [index, character] of line.split('').entries()) {
    if (quote !== null) {
      if (character === quote) quote = null;
    } else if ((character === "'" || character === '"') && (index === 0 || /[\s:[{,]/.test(line[index - 1] ?? ''))) quote = character;
    else if (character === '#' && (index === 0 || /\s/.test(line[index - 1] ?? ''))) return index;
  }
  return -1;
}

function listYamlComments(text: string): Array<FileComment> {
  return text.split('\n').flatMap((line, index) => {
    const start: number = findYamlCommentStart(line);
    if (start === -1) return [];
    return [{ text: line.slice(start).trimEnd(), line: index + 1, lineCount: 1, isOwnLine: line.slice(0, start).trim() === '' }];
  });
}

function listScriptComments(path: string, text: string): Array<FileComment> {
  const kind: ts.ScriptKind = path.endsWith('.json') ? ts.ScriptKind.JSON : ts.ScriptKind.TS;
  const source: ts.SourceFile = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, kind);
  const ranges: Map<number, ts.CommentRange> = new Map<number, ts.CommentRange>();
  const collect = (node: ts.Node): void => {
    (ts.getLeadingCommentRanges(text, node.getFullStart()) ?? []).forEach((range) => ranges.set(range.pos, range));
    (ts.getTrailingCommentRanges(text, node.getEnd()) ?? []).forEach((range) => ranges.set(range.pos, range));
    node.getChildren(source).forEach(collect);
  };
  collect(source);
  return [...ranges.values()]
    .sort((first, second) => first.pos - second.pos)
    .map((range) => {
      const { line, character } = source.getLineAndCharacterOfPosition(range.pos);
      const comment: string = text.slice(range.pos, range.end);
      const lineStart: number = range.pos - character;
      return {
        text: comment,
        line: line + 1,
        lineCount: comment.split('\n').length,
        isOwnLine: text.slice(lineStart, range.pos).trim() === '',
      };
    });
}

export function listFileComments(path: string, text: string): Array<FileComment> {
  return /\.ya?ml$/.test(path) ? listYamlComments(text) : listScriptComments(path, text);
}
