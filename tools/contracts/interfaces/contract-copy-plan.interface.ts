import type { PlannedContractFile } from './planned-contract-file.interface.ts';

/** Files to copy into UI and the problems that stop the copy. */
export interface ContractCopyPlan {
  readonly files: ReadonlyArray<PlannedContractFile>;
  readonly problems: ReadonlyArray<string>;
}
