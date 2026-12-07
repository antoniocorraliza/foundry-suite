/** Name of the compile error for data passed to a component without a public `dialogData` input. */
export interface FoundryDialogComponentWithoutDialogData {
  readonly 'This dialog component has no public dialogData input': never;
}
