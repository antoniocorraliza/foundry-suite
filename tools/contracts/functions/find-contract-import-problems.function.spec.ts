import { describe, expect, it } from 'vitest';
import { CORE_CONTRACT_DIRECTORY } from '../constants/contract-copies.constant.ts';
import type { ContractImportRequest } from '../interfaces/contract-import-request.interface.ts';
import { findContractImportProblems } from './find-contract-import-problems.function.ts';

const PATH: string = `${CORE_CONTRACT_DIRECTORY}/types/foundry-dialog-open-options.type.ts`;
const ENTRY_PATHS: ReadonlySet<string> = new Set<string>([PATH, `${CORE_CONTRACT_DIRECTORY}/types/foundry-dialog-label.type.ts`]);

function checkImports(lines: ReadonlyArray<string>): Array<string> {
  const request: ContractImportRequest = { path: PATH, content: lines.join('\n'), uiEntry: 'dialog', entryPaths: ENTRY_PATHS };
  return findContractImportProblems(request);
}

describe('findContractImportProblems', () => {
  it('accepts type imports from @angular/core, rxjs and another port type copied to the same entry', () => {
    const lines: ReadonlyArray<string> = [
      "import type { Injector } from '@angular/core';",
      "import type { Observable } from 'rxjs';",
      "import type { FoundryDialogLabel } from './foundry-dialog-label.type';",
      'export type Probe = Injector | Observable<FoundryDialogLabel>;',
    ];
    expect(checkImports(lines)).toEqual([]);
  });

  it('rejects an import of Core, which UI must never depend on', () => {
    const lines: ReadonlyArray<string> = ['', "import type { FoundryClock } from '@antoniocorraliza/foundry-core';"];
    expect(checkImports(lines)).toEqual([
      `${PATH}:2: imports @antoniocorraliza/foundry-core: port types only import @angular/core, rxjs and each other`,
    ]);
  });

  it('rejects an import type node and a re-export of a package outside the list', () => {
    const lines: ReadonlyArray<string> = [
      "export type Probe = import('@antoniocorraliza/foundry-utils').FoundryCalendarDay;",
      "export type { Signal } from '@angular/common';",
    ];
    expect(checkImports(lines)).toEqual([
      `${PATH}:1: imports @antoniocorraliza/foundry-utils: port types only import @angular/core, rxjs and each other`,
      `${PATH}:2: imports @angular/common: port types only import @angular/core, rxjs and each other`,
    ]);
  });

  it('rejects a relative import of a file that is not copied to the same entry of UI', () => {
    const lines: ReadonlyArray<string> = [
      "import type { FoundryUserNotification } from '../interfaces/foundry-user-notification.interface';",
    ];
    expect(checkImports(lines)).toEqual([
      `${PATH}:1: imports ../interfaces/foundry-user-notification.interface, which is not copied to the dialog entry of UI`,
    ]);
  });

  it('rejects an import of values, which would put code in the copy', () => {
    const lines: ReadonlyArray<string> = ["import { Injector } from '@angular/core';", "import { type Type } from '@angular/core';"];
    expect(checkImports(lines)).toEqual([
      `${PATH}:1: imports values from @angular/core: port types use import type`,
      `${PATH}:2: imports values from @angular/core: port types use import type`,
    ]);
  });
});
