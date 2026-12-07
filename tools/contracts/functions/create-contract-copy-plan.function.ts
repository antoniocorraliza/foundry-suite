import { toKebabCase } from '../../lint/functions/to-kebab-case.function.ts';
import { CORE_CONTRACT_DIRECTORY, UI_PACKAGE_DIRECTORY } from '../constants/contract-copies.constant.ts';
import type { ContractCopy } from '../interfaces/contract-copy.interface.ts';
import type { ContractCopyPlan } from '../interfaces/contract-copy-plan.interface.ts';
import type { ContractPlanRequest } from '../interfaces/contract-plan-request.interface.ts';
import type { PlannedContractFile } from '../interfaces/planned-contract-file.interface.ts';
import { findContractFilePath } from './find-contract-file-path.function.ts';
import { findContractImportProblems } from './find-contract-import-problems.function.ts';

function listEntryCopies(copy: ContractCopy, request: ContractPlanRequest, problems: Array<string>): Array<PlannedContractFile> {
  const corePaths: ReadonlyArray<string> = [...request.coreFiles.keys()];
  const entryPaths: Array<string> = [];
  copy.typeNames.forEach((typeName) => {
    const path: string | null = findContractFilePath(typeName, corePaths);
    if (path !== null) entryPaths.push(path);
    else {
      const fileName: string = toKebabCase(typeName);
      problems.push(
        `${CORE_CONTRACT_DIRECTORY}: no file for ${typeName}, expected types/${fileName}.type.ts or interfaces/${fileName}.interface.ts`,
      );
    }
  });
  const entryPathSet: ReadonlySet<string> = new Set<string>(entryPaths);
  return entryPaths.map((corePath) => {
    const content: string = request.coreFiles.get(corePath) ?? '';
    problems.push(...findContractImportProblems({ path: corePath, content, uiEntry: copy.uiEntry, entryPaths: entryPathSet }));
    const uiPath: string = `${UI_PACKAGE_DIRECTORY}/${copy.uiEntry}/src/contract/${corePath.slice(CORE_CONTRACT_DIRECTORY.length + 1)}`;
    return { corePath, uiPath, content };
  });
}

export function createContractCopyPlan(request: ContractPlanRequest): ContractCopyPlan {
  const problems: Array<string> = [];
  const files: Array<PlannedContractFile> = request.copies.flatMap((copy) => listEntryCopies(copy, request, problems));
  const copiedPaths: ReadonlySet<string> = new Set<string>(files.map((file) => file.corePath));
  [...request.coreFiles.keys()]
    .filter((path) => !copiedPaths.has(path))
    .forEach((path) => problems.push(`${path}: no entry of UI copies this port type, add it to CONTRACT_COPIES`));
  return { files, problems };
}
