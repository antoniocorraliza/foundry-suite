/** Copy of one port type file, with the path of the Core file and of its copy in UI, both from the root of the repository. */
export interface PlannedContractFile {
  readonly corePath: string;
  readonly uiPath: string;
  readonly content: string;
}
