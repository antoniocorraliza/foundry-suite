import ts from 'typescript';
import { LIFECYCLE_HOOK_NAME, MEMBER_CALL_SECTIONS } from '../constants/class-member-sections.constant.ts';
import { SECTION_MARKER_COMMENT, SECTION_MARKERS } from '../constants/comment-patterns.constant.ts';
import type { MemberSection } from '../interfaces/member-section.interface.ts';
import type { ClassSection } from '../types/class-section.type.ts';

function getCalleeName(expression: ts.Expression): string | null {
  if (ts.isIdentifier(expression)) return expression.text;
  if (ts.isPropertyAccessExpression(expression)) return getCalleeName(expression.expression);
  return null;
}

function findMemberSection(member: ts.ClassElement): MemberSection | null {
  if (ts.isMethodDeclaration(member) && ts.isIdentifier(member.name) && LIFECYCLE_HOOK_NAME.test(member.name.text)) {
    return { label: member.name.text, section: 'LIFECYCLE HOOKS' };
  }
  if (!ts.isPropertyDeclaration(member) || member.initializer === undefined || !ts.isCallExpression(member.initializer)) return null;
  const calleeName: string | null = getCalleeName(member.initializer.expression);
  const section: ClassSection | null = calleeName === null ? null : (MEMBER_CALL_SECTIONS[calleeName] ?? null);
  return section === null ? null : { label: `${calleeName}()`, section };
}

function findMarkers(text: string, member: ts.ClassElement): Array<ts.CommentRange> {
  return (ts.getLeadingCommentRanges(text, member.getFullStart()) ?? []).filter((range) =>
    SECTION_MARKER_COMMENT.test(text.slice(range.pos, range.end)),
  );
}

function findClassProblems(source: ts.SourceFile, node: ts.ClassLikeDeclaration, path: string): Array<string> {
  const text: string = source.getFullText();
  if (node.members.every((member) => findMarkers(text, member).length === 0)) return [];
  const problems: Array<string> = [];
  const getLine = (position: number): number => source.getLineAndCharacterOfPosition(position).line + 1;
  let currentSection: string | null = null;
  let lastIndex: number = -1;
  node.members.forEach((member) => {
    findMarkers(text, member).forEach((range) => {
      const marker: string = SECTION_MARKER_COMMENT.exec(text.slice(range.pos, range.end))?.[1] ?? '';
      const index: number = SECTION_MARKERS.indexOf(marker as ClassSection);
      if (index === -1) problems.push(`${path}:${getLine(range.pos)}: unknown class section: // ${marker}`);
      else if (index <= lastIndex) problems.push(`${path}:${getLine(range.pos)}: class section out of order: // ${marker}`);
      lastIndex = Math.max(lastIndex, index);
      currentSection = marker;
    });
    const expected: MemberSection | null = findMemberSection(member);
    if (expected === null || expected.section === currentSection) return;
    const place: string = currentSection === null ? 'above the first section' : `// ${currentSection}`;
    problems.push(`${path}:${getLine(member.getStart(source))}: ${expected.label} goes under // ${expected.section}, not ${place}`);
  });
  return problems;
}

export function findClassSectionProblems(path: string, text: string): Array<string> {
  const source: ts.SourceFile = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  const problems: Array<string> = [];
  const visit = (node: ts.Node): void => {
    if (ts.isClassLike(node)) problems.push(...findClassProblems(source, node, path));
    ts.forEachChild(node, visit);
  };
  visit(source);
  return problems;
}
