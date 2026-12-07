import ts from 'typescript';
import {
  ACTION_VERSION_COMMENT,
  PURE_ANNOTATION,
  SECTION_MARKER_COMMENT,
  SECTION_MARKERS,
  TOOL_DIRECTIVE_COMMENT,
} from '../constants/comment-patterns.constant.ts';
import { TOOL_COMMENT_FILE } from '../constants/file-patterns.constant.ts';
import { PERIOD_PROBLEM, SEVERAL_LINES_PROBLEM } from '../constants/tool-comment-problems.constant.ts';
import type { ToolComment } from '../interfaces/tool-comment.interface.ts';
import type { ClassSection } from '../types/class-section.type.ts';

function isSectionMarker(comment: string): boolean {
  const marker: string | null = SECTION_MARKER_COMMENT.exec(comment)?.[1] ?? null;
  return marker !== null && SECTION_MARKERS.includes(marker as ClassSection);
}

function isExplainingComment(comment: string): boolean {
  if (comment.startsWith('/**') || isSectionMarker(comment)) return false;
  return ![PURE_ANNOTATION, TOOL_DIRECTIVE_COMMENT, ACTION_VERSION_COMMENT].some((pattern) => pattern.test(comment));
}

function isFollowedBy(comment: ToolComment, next: ToolComment | undefined): boolean {
  if (next === undefined || comment.text.startsWith('/*') || next.text.startsWith('/*')) return false;
  return comment.isOwnLine && next.isOwnLine && comment.line + 1 === next.line;
}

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

function listYamlComments(text: string): Array<ToolComment> {
  return text.split('\n').flatMap((line, index) => {
    const start: number = findYamlCommentStart(line);
    if (start === -1) return [];
    return [{ text: line.slice(start).trimEnd(), line: index + 1, lineCount: 1, isOwnLine: line.slice(0, start).trim() === '' }];
  });
}

function listScriptComments(path: string, text: string): Array<ToolComment> {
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

export function findToolCommentProblems(path: string, text: string): Array<string> {
  if (!TOOL_COMMENT_FILE.test(path)) return [];
  const comments: Array<ToolComment> = (/\.ya?ml$/.test(path) ? listYamlComments(text) : listScriptComments(path, text)).filter((comment) =>
    isExplainingComment(comment.text),
  );
  const problems: Array<string> = [];
  comments.forEach((comment, index) => {
    const previous: ToolComment | undefined = comments[index - 1];
    const next: ToolComment | undefined = comments[index + 1];
    if (previous !== undefined && isFollowedBy(previous, comment)) return;
    if (comment.lineCount > 1 || isFollowedBy(comment, next)) problems.push(`${path}:${comment.line}: ${SEVERAL_LINES_PROBLEM}`);
    else if (/\.\s*(?:\*\/)?$/.test(comment.text)) problems.push(`${path}:${comment.line}: ${PERIOD_PROBLEM}`);
  });
  return problems;
}
