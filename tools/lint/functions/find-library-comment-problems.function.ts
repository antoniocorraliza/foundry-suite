import { DIRECTIVE_WITH_REASON, PURE_ANNOTATION, SECTION_MARKERS } from '../constants/comment-patterns.constant.ts';
import { listFileComments } from './list-file-comments.function.ts';

function isAllowedComment(comment: string): boolean {
  if (comment.startsWith('/**') && comment !== '/**/') return true;
  if (SECTION_MARKERS.some((marker) => comment === `// ${marker}`)) return true;
  return PURE_ANNOTATION.test(comment) || DIRECTIVE_WITH_REASON.test(comment);
}

export function findLibraryCommentProblems(path: string, text: string): Array<string> {
  return listFileComments(path, text)
    .filter((comment) => !isAllowedComment(comment.text))
    .map(
      (comment) =>
        `${path}:${comment.line}: comment in a library (only JSDoc, section markers, pure annotations and directives with a reason): ${comment.text.split('\n')[0]?.slice(0, 80) ?? ''}`,
    );
}
