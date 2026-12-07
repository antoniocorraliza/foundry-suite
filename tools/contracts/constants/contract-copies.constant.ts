import type { ContractCopy } from '../interfaces/contract-copy.interface.ts';

export const CORE_CONTRACT_DIRECTORY: string = 'projects/antoniocorraliza/foundry-core/src/contract';
export const UI_PACKAGE_DIRECTORY: string = 'projects/antoniocorraliza/foundry-ui';
export const CONTRACT_PACKAGE_IMPORTS: ReadonlyArray<string> = ['@angular/core', 'rxjs'];
export const CONTRACT_COPIES: ReadonlyArray<ContractCopy> = [
  { uiEntry: 'notification', typeNames: ['FoundryNotificationSeverity', 'FoundryUserNotification'] },
  {
    uiEntry: 'dialog',
    typeNames: [
      'FoundryDialogReference',
      'FoundryDialogOutcome',
      'FoundryDialogDismissal',
      'FoundryDialogLabel',
      'FoundryDialogDataOf',
      'FoundryDialogResultOf',
      'FoundryDialogComponentWithoutDialogData',
      'FoundryDialogInvalidReferenceInput',
      'FoundryDialogDataOption',
      'FoundryDialogReferenceCheck',
      'FoundryDialogOpenOptions',
      'FoundryDialogHandle',
      'FoundryConfirmationOptions',
    ],
  },
];
