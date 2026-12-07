import { toKebabCase } from '../../lint/functions/to-kebab-case.function.ts';
import { CORE_CONTRACT_DIRECTORY } from '../constants/contract-copies.constant.ts';

export function findContractFilePath(typeName: string, coreFilePaths: ReadonlyArray<string>): string | null {
  const fileName: string = toKebabCase(typeName);
  const candidates: ReadonlyArray<string> = [
    `${CORE_CONTRACT_DIRECTORY}/types/${fileName}.type.ts`,
    `${CORE_CONTRACT_DIRECTORY}/interfaces/${fileName}.interface.ts`,
  ];
  return candidates.find((candidate) => coreFilePaths.includes(candidate)) ?? null;
}
