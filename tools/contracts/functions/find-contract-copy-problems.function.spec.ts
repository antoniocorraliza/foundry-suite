import { describe, expect, it } from 'vitest';
import { CORE_CONTRACT_DIRECTORY, UI_PACKAGE_DIRECTORY } from '../constants/contract-copies.constant.ts';
import type { PlannedContractFile } from '../interfaces/planned-contract-file.interface.ts';
import { findContractCopyProblems } from './find-contract-copy-problems.function.ts';

const CORE_PATH: string = `${CORE_CONTRACT_DIRECTORY}/types/foundry-dialog-label.type.ts`;
const UI_PATH: string = `${UI_PACKAGE_DIRECTORY}/dialog/src/contract/types/foundry-dialog-label.type.ts`;
const CONTENT: string = 'export type FoundryDialogLabel =\n  | { readonly ariaLabel: string }\n  | { readonly ariaLabelledBy: string };\n';
const PLANNED: ReadonlyArray<PlannedContractFile> = [{ corePath: CORE_PATH, uiPath: UI_PATH, content: CONTENT }];

function checkCopy(uiContent: string): Array<string> {
  return findContractCopyProblems(PLANNED, new Map<string, string>([[UI_PATH, uiContent]]));
}

describe('findContractCopyProblems', () => {
  it('accepts copies that match the files of Core byte for byte', () => {
    expect(checkCopy(CONTENT)).toEqual([]);
  });

  it('reports a missing copy', () => {
    expect(findContractCopyProblems(PLANNED, new Map<string, string>())).toEqual([
      `${UI_PATH}: missing copy of ${CORE_PATH}, run npm run contracts:update`,
    ]);
  });

  it('reports the first line that differs, even when only a space was added', () => {
    expect(checkCopy(CONTENT.replace('ariaLabelledBy: string', 'ariaLabelledBy:  string'))).toEqual([
      `${UI_PATH}:3: differs from ${CORE_PATH}, run npm run contracts:update`,
    ]);
  });

  it('reports a copy that only changes the line endings or the final newline', () => {
    expect(checkCopy(CONTENT.replaceAll('\n', '\r\n'))).toEqual([`${UI_PATH}:1: differs from ${CORE_PATH}, run npm run contracts:update`]);
    expect(checkCopy(CONTENT.trimEnd())).toEqual([`${UI_PATH}:4: differs from ${CORE_PATH}, run npm run contracts:update`]);
  });

  it('reports a file in a contract folder of UI that copies no port type of Core', () => {
    const stalePath: string = `${UI_PACKAGE_DIRECTORY}/dialog/src/contract/types/foundry-dialog-size.type.ts`;
    const uiFiles: ReadonlyMap<string, string> = new Map<string, string>([
      [UI_PATH, CONTENT],
      [stalePath, 'export type FoundryDialogSize = string;\n'],
    ]);
    expect(findContractCopyProblems(PLANNED, uiFiles)).toEqual([
      `${stalePath}: copies no port type of Core, remove it with npm run contracts:update`,
    ]);
  });
});
