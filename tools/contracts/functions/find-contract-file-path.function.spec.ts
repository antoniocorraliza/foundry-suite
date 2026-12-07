import { describe, expect, it } from 'vitest';
import { CORE_CONTRACT_DIRECTORY } from '../constants/contract-copies.constant.ts';
import { findContractFilePath } from './find-contract-file-path.function.ts';

const CORE_FILES: ReadonlyArray<string> = [
  `${CORE_CONTRACT_DIRECTORY}/types/foundry-dialog-data-of.type.ts`,
  `${CORE_CONTRACT_DIRECTORY}/interfaces/foundry-dialog-reference.interface.ts`,
];

describe('findContractFilePath', () => {
  it('finds a type alias in types/ by its name in kebab case', () => {
    expect(findContractFilePath('FoundryDialogDataOf', CORE_FILES)).toBe(`${CORE_CONTRACT_DIRECTORY}/types/foundry-dialog-data-of.type.ts`);
  });

  it('finds an interface in interfaces/ by its name in kebab case', () => {
    expect(findContractFilePath('FoundryDialogReference', CORE_FILES)).toBe(
      `${CORE_CONTRACT_DIRECTORY}/interfaces/foundry-dialog-reference.interface.ts`,
    );
  });

  it('returns null for a name whose file is only a longer name that starts the same way', () => {
    expect(findContractFilePath('FoundryDialogData', CORE_FILES)).toBeNull();
  });

  it('only looks inside the contract folder of Core', () => {
    const outside: ReadonlyArray<string> = ['projects/antoniocorraliza/foundry-core/src/types/foundry-dialog-label.type.ts'];
    expect(findContractFilePath('FoundryDialogLabel', outside)).toBeNull();
  });
});
