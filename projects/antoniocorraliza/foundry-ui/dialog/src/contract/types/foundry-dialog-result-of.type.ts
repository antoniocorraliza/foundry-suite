import type { InputSignalWithTransform } from '@angular/core';
import type { FoundryDialogReference } from '../interfaces/foundry-dialog-reference.interface';

/** Result of the public `dialogReference` input of a component: `void` without that input, `unknown` for `any`. */
export type FoundryDialogResultOf<C> = 0 extends 1 & C
  ? unknown
  : 'dialogReference' extends keyof C
    ? C extends { readonly dialogReference?: infer Member }
      ? NonNullable<Member extends InputSignalWithTransform<infer _Read, infer Value> ? Value : Member> extends FoundryDialogReference<
          infer Result
        >
        ? Result
        : never
      : void
    : void;
