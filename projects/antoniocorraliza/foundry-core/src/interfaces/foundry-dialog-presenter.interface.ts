import type { Signal, Type } from '@angular/core';
import type { Observable } from 'rxjs';
import type { FoundryConfirmationOptions } from '../contract/interfaces/foundry-confirmation-options.interface';
import type { FoundryDialogHandle } from '../contract/interfaces/foundry-dialog-handle.interface';
import type { FoundryDialogOpenOptions } from '../contract/types/foundry-dialog-open-options.type';
import type { FoundryDialogResultOf } from '../contract/types/foundry-dialog-result-of.type';

/** Port that opens dialogs. */
export interface FoundryDialogPresenter {
  /** Opens a component as a dialog, with its data and result taken from its `dialogData` and `dialogReference` inputs. */
  open<C>(component: Type<C>, options: FoundryDialogOpenOptions<C>): FoundryDialogHandle<FoundryDialogResultOf<C>>;
  /** Asks the user to confirm: emits `true` only when confirmed, `false` for any other close, and completes. */
  confirm(options: FoundryConfirmationOptions): Observable<boolean>;
  /** Closes every open dialog, from the last to the first, as dismissed by `closeAll`. */
  closeAll(): void;
  readonly openDialogCount: Signal<number>;
}
