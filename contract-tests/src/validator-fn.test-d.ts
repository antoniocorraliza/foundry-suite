import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { createControlValidator, isDniOrNie, isUuid } from '@antoniocorraliza/foundry-utils/validation';

declare const control: AbstractControl;

const dniValidator: ValidatorFn = createControlValidator(isDniOrNie, 'dni');
const validators: Array<ValidatorFn> = [dniValidator, createControlValidator(isUuid, 'uuid')];
const errors: ValidationErrors | null = createControlValidator(isDniOrNie, 'dni')(control);

validators.push(dniValidator);
console.log(errors);

// @ts-expect-error the error key is a text
createControlValidator(isDniOrNie, 1);
// @ts-expect-error the check receives one value and returns a boolean
createControlValidator((first: string, second: string): boolean => first === second, 'same');
