/** Input that a dialog component receives to close itself. */
export interface FoundryDialogReference<Result> {
  /** Closes the dialog with a result. Only the first call to `close` or `dismiss` counts. */
  close(result: Result): void;
  /** Closes the dialog without a result. Only the first call to `close` or `dismiss` counts. */
  dismiss(): void;
}
