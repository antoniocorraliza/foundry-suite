import { describe, expect, it } from 'vitest';
import { CORE_CONTRACT_DIRECTORY, UI_PACKAGE_DIRECTORY } from '../constants/contract-copies.constant.ts';
import type { ContractCopy } from '../interfaces/contract-copy.interface.ts';
import type { ContractCopyPlan } from '../interfaces/contract-copy-plan.interface.ts';
import { createContractCopyPlan } from './create-contract-copy-plan.function.ts';

const SEVERITY_PATH: string = `${CORE_CONTRACT_DIRECTORY}/types/foundry-notification-severity.type.ts`;
const NOTIFICATION_PATH: string = `${CORE_CONTRACT_DIRECTORY}/interfaces/foundry-user-notification.interface.ts`;
const SEVERITY: string = "export type FoundryNotificationSeverity = 'info' | 'error';\n";
const NOTIFICATION: string = [
  "import type { FoundryNotificationSeverity } from '../types/foundry-notification-severity.type';",
  'export interface FoundryUserNotification {',
  '  readonly severity: FoundryNotificationSeverity;',
  '}',
  '',
].join('\n');
const CORE_FILES: ReadonlyMap<string, string> = new Map<string, string>([
  [SEVERITY_PATH, SEVERITY],
  [NOTIFICATION_PATH, NOTIFICATION],
]);
const NOTIFICATION_COPY: ContractCopy = { uiEntry: 'notification', typeNames: ['FoundryNotificationSeverity', 'FoundryUserNotification'] };

describe('createContractCopyPlan', () => {
  it('copies each type into the contract folder of its entry of UI, at the same path and with the same text', () => {
    const plan: ContractCopyPlan = createContractCopyPlan({ copies: [NOTIFICATION_COPY], coreFiles: CORE_FILES });
    expect(plan).toEqual({
      files: [
        {
          corePath: SEVERITY_PATH,
          uiPath: `${UI_PACKAGE_DIRECTORY}/notification/src/contract/types/foundry-notification-severity.type.ts`,
          content: SEVERITY,
        },
        {
          corePath: NOTIFICATION_PATH,
          uiPath: `${UI_PACKAGE_DIRECTORY}/notification/src/contract/interfaces/foundry-user-notification.interface.ts`,
          content: NOTIFICATION,
        },
      ],
      problems: [],
    });
  });

  it('reports a type of the list that has no file in the contract folder of Core', () => {
    const copies: ReadonlyArray<ContractCopy> = [{ uiEntry: 'notification', typeNames: [...NOTIFICATION_COPY.typeNames, 'FoundryToast'] }];
    expect(createContractCopyPlan({ copies, coreFiles: CORE_FILES }).problems).toEqual([
      `${CORE_CONTRACT_DIRECTORY}: no file for FoundryToast, expected types/foundry-toast.type.ts or interfaces/foundry-toast.interface.ts`,
    ]);
  });

  it('reports a file of the contract folder of Core that no entry of UI copies', () => {
    const copies: ReadonlyArray<ContractCopy> = [{ uiEntry: 'notification', typeNames: ['FoundryNotificationSeverity'] }];
    expect(createContractCopyPlan({ copies, coreFiles: CORE_FILES }).problems).toEqual([
      `${NOTIFICATION_PATH}: no entry of UI copies this port type, add it to CONTRACT_COPIES`,
    ]);
  });

  it('reports a copied file that imports a port type copied to another entry', () => {
    const copies: ReadonlyArray<ContractCopy> = [
      { uiEntry: 'notification', typeNames: ['FoundryUserNotification'] },
      { uiEntry: 'dialog', typeNames: ['FoundryNotificationSeverity'] },
    ];
    expect(createContractCopyPlan({ copies, coreFiles: CORE_FILES }).problems).toEqual([
      `${NOTIFICATION_PATH}:1: imports ../types/foundry-notification-severity.type, which is not copied to the notification entry of UI`,
    ]);
  });
});
