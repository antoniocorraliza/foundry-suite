import { EXAMPLE_TAG_LINE, INLINE_CODE } from '../constants/comment-patterns.constant.ts';
import { LIBRARY_TYPESCRIPT_FILE, TOOL_COMMENT_FILE } from '../constants/file-patterns.constant.ts';
import { SEMICOLON_PROBLEM } from '../constants/semicolon-problem.constant.ts';
import { listFileComments } from './list-file-comments.function.ts';

function hasSemicolonOutsideCode(comment: string): boolean {
  return comment.replace(EXAMPLE_TAG_LINE, '').replace(INLINE_CODE, '').includes(';');
}

export function findSemicolonCommentProblems(path: string, text: string): Array<string> {
  const isToolFile: boolean = TOOL_COMMENT_FILE.test(path);
  if (!isToolFile && !LIBRARY_TYPESCRIPT_FILE.test(path)) return [];
  return listFileComments(path, text)
    .filter((comment) => (isToolFile || comment.text.startsWith('/**')) && hasSemicolonOutsideCode(comment.text))
    .map((comment) => `${path}:${comment.line}: ${SEMICOLON_PROBLEM}`);
}
