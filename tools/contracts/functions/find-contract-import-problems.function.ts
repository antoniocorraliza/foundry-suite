import { posix } from 'node:path';
import ts from 'typescript';
import { CONTRACT_PACKAGE_IMPORTS } from '../constants/contract-copies.constant.ts';
import type { ContractImportRequest } from '../interfaces/contract-import-request.interface.ts';

function findSpecifierProblem(request: ContractImportRequest, specifier: string): string | null {
  if (!specifier.startsWith('.')) {
    return CONTRACT_PACKAGE_IMPORTS.includes(specifier)
      ? null
      : `imports ${specifier}: port types only import ${CONTRACT_PACKAGE_IMPORTS.join(', ')} and each other`;
  }
  const target: string = `${posix.join(posix.dirname(request.path), specifier)}.ts`;
  return request.entryPaths.has(target) ? null : `imports ${specifier}, which is not copied to the ${request.uiEntry} entry of UI`;
}

function hasOnlyTypeImports(declaration: ts.ImportDeclaration): boolean {
  const clause: ts.ImportClause | undefined = declaration.importClause;
  return clause !== undefined && clause.isTypeOnly;
}

export function findContractImportProblems(request: ContractImportRequest): Array<string> {
  const source: ts.SourceFile = ts.createSourceFile(request.path, request.content, ts.ScriptTarget.Latest, true);
  const problems: Array<string> = [];
  const addProblem = (node: ts.Node, problem: string): void => {
    const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
    problems.push(`${request.path}:${line + 1}: ${problem}`);
  };
  const visit = (node: ts.Node): void => {
    const specifierNode: ts.Expression | null =
      ts.isImportDeclaration(node) || ts.isExportDeclaration(node) ? (node.moduleSpecifier ?? null) : null;
    if (specifierNode !== null && ts.isStringLiteral(specifierNode)) {
      const problem: string | null = findSpecifierProblem(request, specifierNode.text);
      if (problem !== null) addProblem(node, problem);
      else if (ts.isImportDeclaration(node) && !hasOnlyTypeImports(node)) {
        addProblem(node, `imports values from ${specifierNode.text}: port types use import type`);
      }
    }
    if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) && ts.isStringLiteral(node.argument.literal)) {
      const problem: string | null = findSpecifierProblem(request, node.argument.literal.text);
      if (problem !== null) addProblem(node, problem);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return problems;
}
