/** One port type file, by path from the root of the repository, and the Core paths copied to the same entry of UI. */
export interface ContractImportRequest {
  readonly path: string;
  readonly content: string;
  readonly uiEntry: string;
  readonly entryPaths: ReadonlySet<string>;
}
