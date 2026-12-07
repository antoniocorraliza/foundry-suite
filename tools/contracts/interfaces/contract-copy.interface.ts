/** Port types of Core that one entry of UI receives as a copy. */
export interface ContractCopy {
  readonly uiEntry: string;
  readonly typeNames: ReadonlyArray<string>;
}
