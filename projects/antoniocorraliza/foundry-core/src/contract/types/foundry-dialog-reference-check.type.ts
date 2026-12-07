import type { InputSignalWithTransform } from '@angular/core';
import type { FoundryDialogInvalidReferenceInput } from '../interfaces/foundry-dialog-invalid-reference-input.interface';

/** Check that turns a `dialogReference` input of another type into a compile error with a name. */
export type FoundryDialogReferenceCheck<C> = 0 extends 1 & C
  ? unknown
  : 'dialogReference' extends keyof C
    ? C extends { readonly dialogReference?: infer Member }
      ? NonNullable<Member extends InputSignalWithTransform<infer _Read, infer Value> ? Value : Member> extends {
          close(result: never): void;
          dismiss(): void;
        }
        ? unknown
        : FoundryDialogInvalidReferenceInput
      : unknown
    : unknown;
