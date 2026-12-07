import type { InputSignalWithTransform } from '@angular/core';

/** Value that the public `dialogData` input of a component accepts: `undefined` without that input, `unknown` for `any`. */
export type FoundryDialogDataOf<C> = 0 extends 1 & C
  ? unknown
  : 'dialogData' extends keyof C
    ? C extends { readonly dialogData?: infer Member }
      ? Member extends InputSignalWithTransform<infer _Read, infer Value>
        ? Value
        : C extends { readonly dialogData: unknown }
          ? Member
          : Member | undefined
      : undefined
    : undefined;
