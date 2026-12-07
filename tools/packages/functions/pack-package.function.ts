import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import type { NpmPackEntry } from '../interfaces/npm-pack-entry.interface.ts';

export function packPackage(distDirectory: string, workDirectory: string): string {
  const packOutput: string = execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', workDirectory], {
    cwd: distDirectory,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const packed: NpmPackEntry | undefined = (JSON.parse(packOutput) as ReadonlyArray<NpmPackEntry>)[0];
  if (!packed) throw new Error(`[install-package-tarballs]: npm pack returned nothing for ${distDirectory}`);
  return join(workDirectory, packed.filename);
}
