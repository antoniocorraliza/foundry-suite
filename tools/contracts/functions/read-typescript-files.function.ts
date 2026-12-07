import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { posix } from 'node:path';

export function readTypescriptFiles(directory: string): Map<string, string> {
  if (!existsSync(directory)) return new Map<string, string>();
  const paths: Array<string> = readdirSync(directory, { recursive: true, encoding: 'utf8' })
    .map((path) => posix.join(directory, path.split('\\').join('/')))
    .filter((path) => path.endsWith('.ts') && !path.endsWith('.spec.ts'))
    .sort();
  return new Map<string, string>(paths.map((path) => [path, readFileSync(path, 'utf8')]));
}
