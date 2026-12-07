import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { CONTRACT_COPIES, CORE_CONTRACT_DIRECTORY, UI_PACKAGE_DIRECTORY } from './constants/contract-copies.constant.ts';
import { createContractCopyPlan } from './functions/create-contract-copy-plan.function.ts';
import { findContractCopyProblems } from './functions/find-contract-copy-problems.function.ts';
import { readTypeScriptFiles } from './functions/read-type-script-files.function.ts';
import type { ContractCopyPlan } from './interfaces/contract-copy-plan.interface.ts';

function main(): number {
  const isCheck: boolean = process.argv.includes('--check');
  const plan: ContractCopyPlan = createContractCopyPlan({
    copies: CONTRACT_COPIES,
    coreFiles: readTypeScriptFiles(CORE_CONTRACT_DIRECTORY),
  });
  if (plan.problems.length > 0) {
    plan.problems.forEach((problem) => console.log(problem));
    console.error(`[copy-contract-types]: ${plan.problems.length} problem(s) in the port types of Core, see tools/contracts/README.md`);
    return 1;
  }
  const uiFiles: Map<string, string> = new Map<string, string>(
    readdirSync(UI_PACKAGE_DIRECTORY, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .flatMap((entry) => [...readTypeScriptFiles(`${UI_PACKAGE_DIRECTORY}/${entry.name}/src/contract`)]),
  );
  const problems: Array<string> = findContractCopyProblems(plan.files, uiFiles);
  if (isCheck) {
    problems.forEach((problem) => console.log(problem));
    if (problems.length > 0) {
      console.error(`[copy-contract-types]: ${problems.length} problem(s), the copies in UI differ from the port types of Core`);
      return 1;
    }
    console.log(`[copy-contract-types]: the ${plan.files.length} port type files of Core match their copies in UI`);
    return 0;
  }
  const plannedPaths: ReadonlySet<string> = new Set<string>(plan.files.map((file) => file.uiPath));
  [...uiFiles.keys()]
    .filter((path) => !plannedPaths.has(path))
    .forEach((path) => {
      rmSync(path);
      console.log(`[copy-contract-types]: removed ${path}`);
    });
  plan.files.forEach((file) => {
    mkdirSync(dirname(file.uiPath), { recursive: true });
    writeFileSync(file.uiPath, file.content);
  });
  console.log(`[copy-contract-types]: copied the ${plan.files.length} port type files of Core into UI`);
  return 0;
}

process.exitCode = main();
