import type { InputSignalWithTransform } from '@angular/core';
import type { FoundryDialogComponentWithoutDialogData } from '../interfaces/foundry-dialog-component-without-dialog-data.interface';

/** Option `data` of a dialog, required when the `dialogData` input of the component cannot be `undefined`. */
export type FoundryDialogDataOption<C> = 0 extends 1 & C
  ? { readonly data?: unknown }
  : 'dialogData' extends keyof C
    ? C extends { readonly dialogData?: infer Member }
      ? Member extends InputSignalWithTransform<infer _Read, infer Value>
        ? undefined extends Value
          ? { readonly data?: Value }
          : { readonly data: Value }
        : C extends { readonly dialogData: unknown }
          ? undefined extends Member
            ? { readonly data?: Member }
            : { readonly data: Member }
          : { readonly data?: Member | undefined }
      : { readonly data?: FoundryDialogComponentWithoutDialogData | undefined }
    : { readonly data?: FoundryDialogComponentWithoutDialogData | undefined };
