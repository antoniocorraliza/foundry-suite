import type { ContractCopy } from './contract-copy.interface.ts';

/** Manifest of the copies and the files of the contract folder of Core, by path from the root of the repository. */
export interface ContractPlanRequest {
  readonly copies: ReadonlyArray<ContractCopy>;
  readonly coreFiles: ReadonlyMap<string, string>;
}
