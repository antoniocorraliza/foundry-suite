import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PACKAGES_DIST_DIRECTORY } from './constants/package-directories.constant.ts';
import { packPackage } from './functions/pack-package.function.ts';

function main(): number {
  const [appDirectory, ...packageFolders] = process.argv.slice(2);
  if (appDirectory === undefined || packageFolders.length === 0) {
    console.error(
      '[install-package-tarballs]: give the folder of the consumer app and the packages, for example tools/jest-smoke foundry-utils',
    );
    return 1;
  }
  if (existsSync(join(appDirectory, 'package.json')) && !existsSync(join(appDirectory, 'node_modules'))) {
    console.error(
      `[install-package-tarballs]: the app is not installed, run \`npm ci --strict-allow-scripts --prefix ${appDirectory}\` first`,
    );
    return 1;
  }
  const unbuiltFolders: Array<string> = packageFolders.filter(
    (folder) => !existsSync(join(PACKAGES_DIST_DIRECTORY, folder, 'package.json')),
  );
  if (unbuiltFolders.length > 0) {
    console.error(`[install-package-tarballs]: ${unbuiltFolders.join(', ')} not built, run \`npm run build\` first`);
    return 1;
  }

  // The tarballs have no dependencies, so unpacking them into node_modules installs exactly what npm would publish.
  const workDirectory: string = mkdtempSync(join(tmpdir(), 'foundry-tarballs-'));
  packageFolders.forEach((folder) => {
    const tarball: string = packPackage(join(PACKAGES_DIST_DIRECTORY, folder), workDirectory);
    const installDirectory: string = join(appDirectory, 'node_modules', '@antoniocorraliza', folder);
    rmSync(installDirectory, { recursive: true, force: true });
    mkdirSync(installDirectory, { recursive: true });
    execFileSync('tar', ['-xzf', tarball, '-C', installDirectory, '--strip-components=1']);
    console.log(`[install-package-tarballs]: installed ${tarball.split('/').pop() ?? tarball} into ${installDirectory}`);
  });
  rmSync(workDirectory, { recursive: true, force: true });
  return 0;
}

process.exitCode = main();
