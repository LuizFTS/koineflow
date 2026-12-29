// On Windows, Vitest loads twice and cannot find its runner when the working
// directory has a lowercase drive letter (c:\), which some VS Code terminals use.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';

const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const cliPackage = createRequire(path.join(cwd, 'package.json')).resolve(
  '@angular/cli/package.json',
);
const ng = path.join(path.dirname(cliPackage), 'bin', 'ng.js');

const { status } = spawnSync(process.execPath, [ng, 'test', ...process.argv.slice(2)], {
  cwd,
  stdio: 'inherit',
});
process.exit(status ?? 1);
