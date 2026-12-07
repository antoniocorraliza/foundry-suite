import type { Observable } from 'rxjs';
import type { FoundryDialogOutcome } from '../types/foundry-dialog-outcome.type';

/** Handle of an open dialog for the code that opened it. */
export interface FoundryDialogHandle<Result> {
  /** Emits once and completes, also when the app is destroyed. */
  readonly outcome: Observable<FoundryDialogOutcome<Result>>;
  /** Closes the dialog with a result; only the first call to `close` or `dismiss` counts. */
  close(result: Result): void;
  /** Closes the dialog without a result; only the first call to `close` or `dismiss` counts. */
  dismiss(): void;
}
