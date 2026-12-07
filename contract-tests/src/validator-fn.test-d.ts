import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { createControlValidator, isDniOrNie, isUuid } from '@antoniocorraliza/foundry-utils/validation';

declare const control: AbstractControl;

[createControlValidator(isDniOrNie, 'dni'), createControlValidator(isUuid, 'uuid')] satisfies Array<ValidatorFn>;
createControlValidator(isDniOrNie, 'dni')(control) satisfies ValidationErrors | null;

// @ts-expect-error the error key is a text
createControlValidator(isDniOrNie, 1);
// @ts-expect-error the check receives one value and returns a boolean
createControlValidator((first: string, second: string): boolean => first === second, 'same');
