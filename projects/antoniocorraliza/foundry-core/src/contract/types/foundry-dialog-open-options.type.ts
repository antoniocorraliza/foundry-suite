import type { Injector } from '@angular/core';
import type { FoundryDialogDataOption } from './foundry-dialog-data-option.type';
import type { FoundryDialogLabel } from './foundry-dialog-label.type';
import type { FoundryDialogReferenceCheck } from './foundry-dialog-reference-check.type';

/** Options to open the component `C` as a dialog, with its data checked against its `dialogData` input. */
export type FoundryDialogOpenOptions<C> = FoundryDialogLabel &
  FoundryDialogDataOption<C> &
  FoundryDialogReferenceCheck<C> & {
    /** Closes the dialog with Escape. Defaults to true. */
    readonly closeOnEscape?: boolean | undefined;
    /** Closes the dialog with a click on the backdrop. Defaults to true. */
    readonly closeOnBackdropClick?: boolean | undefined;
    /** Closes the dialog when a navigation that started after it opened succeeds. Defaults to true. */
    readonly closeOnNavigation?: boolean | undefined;
    /** Injector of the dialog, so that it sees the providers of the code that opens it. */
    readonly injector?: Injector | undefined;
  };
