import {
  ACTION_VERSION_COMMENT,
  PURE_ANNOTATION,
  SECTION_MARKER_COMMENT,
  SECTION_MARKERS,
  TOOL_DIRECTIVE_COMMENT,
} from '../constants/comment-patterns.constant.ts';
import { TOOL_COMMENT_FILE } from '../constants/file-patterns.constant.ts';
import { PERIOD_PROBLEM, SEVERAL_LINES_PROBLEM } from '../constants/tool-comment-problems.constant.ts';
import type { FileComment } from '../interfaces/file-comment.interface.ts';
import type { ClassSection } from '../types/class-section.type.ts';
import { listFileComments } from './list-file-comments.function.ts';

function isSectionMarker(comment: string): boolean {
  const marker: string | null = SECTION_MARKER_COMMENT.exec(comment)?.[1] ?? null;
  return marker !== null && SECTION_MARKERS.includes(marker as ClassSection);
}

function isExplainingComment(comment: string): boolean {
  if (comment.startsWith('/**') || isSectionMarker(comment)) return false;
  return ![PURE_ANNOTATION, TOOL_DIRECTIVE_COMMENT, ACTION_VERSION_COMMENT].some((pattern) => pattern.test(comment));
}

function isFollowedBy(comment: FileComment, next: FileComment | undefined): boolean {
  if (next === undefined || comment.text.startsWith('/*') || next.text.startsWith('/*')) return false;
  return comment.isOwnLine && next.isOwnLine && comment.line + 1 === next.line;
}

export function findToolCommentProblems(path: string, text: string): Array<string> {
  if (!TOOL_COMMENT_FILE.test(path)) return [];
  const comments: Array<FileComment> = listFileComments(path, text).filter((comment) => isExplainingComment(comment.text));
  const problems: Array<string> = [];
  comments.forEach((comment, index) => {
    const previous: FileComment | undefined = comments[index - 1];
    const next: FileComment | undefined = comments[index + 1];
    if (previous !== undefined && isFollowedBy(previous, comment)) return;
    if (comment.lineCount > 1 || isFollowedBy(comment, next)) problems.push(`${path}:${comment.line}: ${SEVERAL_LINES_PROBLEM}`);
    else if (/\.\s*(?:\*\/)?$/.test(comment.text)) problems.push(`${path}:${comment.line}: ${PERIOD_PROBLEM}`);
  });
  return problems;
}
