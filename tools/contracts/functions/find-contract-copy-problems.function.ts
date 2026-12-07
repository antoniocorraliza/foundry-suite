import type { PlannedContractFile } from '../interfaces/planned-contract-file.interface.ts';

function findFirstDifferentLine(expected: string, actual: string): number {
  const expectedLines: ReadonlyArray<string> = expected.split('\n');
  const actualLines: ReadonlyArray<string> = actual.split('\n');
  const differentIndex: number = expectedLines.findIndex((line, index) => line !== actualLines[index]);
  return (differentIndex === -1 ? expectedLines.length : differentIndex) + 1;
}

export function findContractCopyProblems(planned: ReadonlyArray<PlannedContractFile>, uiFiles: ReadonlyMap<string, string>): Array<string> {
  const plannedPaths: ReadonlySet<string> = new Set<string>(planned.map((file) => file.uiPath));
  const problems: Array<string> = planned.flatMap((file) => {
    const copy: string | undefined = uiFiles.get(file.uiPath);
    if (copy === undefined) return [`${file.uiPath}: missing copy of ${file.corePath}, run npm run contracts:update`];
    if (copy === file.content) return [];
    return [`${file.uiPath}:${findFirstDifferentLine(file.content, copy)}: differs from ${file.corePath}, run npm run contracts:update`];
  });
  [...uiFiles.keys()]
    .filter((path) => !plannedPaths.has(path))
    .forEach((path) => problems.push(`${path}: copies no port type of Core, remove it with npm run contracts:update`));
  return problems;
}
