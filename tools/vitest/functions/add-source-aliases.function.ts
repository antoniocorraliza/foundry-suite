import { fileURLToPath } from 'node:url';
import type { Alias } from 'vite';
import type { TestProjectInlineConfiguration } from 'vitest/config';
import { PACKAGES_SOURCE_DIRECTORY } from '../../packages/constants/package-directories.constant.ts';

// Vite ignores the paths of tsconfig
function createSourceAliases(): Array<Alias> {
  const directory: string = fileURLToPath(new URL(`../../../${PACKAGES_SOURCE_DIRECTORY}`, import.meta.url));
  const testDirectory: string = fileURLToPath(new URL('..', import.meta.url));
  return [
    { find: /^@antoniocorraliza\/(foundry-(?:core|ui|utils))$/, replacement: `${directory}/$1/src/public-api.ts` },
    { find: /^@antoniocorraliza\/(foundry-(?:core|ui|utils))\/([a-z-]+)$/, replacement: `${directory}/$1/$2/src/public-api.ts` },
    { find: /^@foundry-test\/(.+)$/, replacement: `${testDirectory}$1` },
  ];
}

export function addSourceAliases(project: TestProjectInlineConfiguration): TestProjectInlineConfiguration {
  return { ...project, resolve: { ...project.resolve, alias: createSourceAliases() } };
}
