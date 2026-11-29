import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

export function sourceSnapshot() {
  const files: string[] = [];
  function visit(dir: string) {
    for (const item of readdirSync(dir, { withFileTypes: true })) {
      if (item.name.startsWith('.')) continue;
      const path = join(dir, item.name);
      if (item.isDirectory()) visit(path);
      else if (/\.(ts|css)$/.test(item.name) && !/\.test\.ts$/.test(item.name)) files.push(path);
    }
  }
  visit('src');
  return Object.fromEntries(files.sort().map(path => [relative('.', path).replaceAll('\\', '/'), createHash('sha256').update(readFileSync(path)).digest('hex')]));
}
